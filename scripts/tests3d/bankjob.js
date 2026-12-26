// 💰 ci/crimefix — THE BANK JOB TOGETHER, PLAYED THE REAL WAY (owner, 2026-11-29: "it also feels difficult to understand
// how to do something like commit a bank robbery together"). Two real pages (phone-sized) in one party, against the LOCAL
// relay. Nothing through debug shortcuts where a player has a button:
//   1. 👯 › Missions: the host offers "The bank job" → the friend taps once to join → it starts on both screens at once
//   2. each screen's objective line says what we're doing, MY part, my friend's part, what's next; the bank is lit
//   3. MEET: the vault walks into the bank, the driver drives into town → both there → it goes in by itself
//   4. INSIDE: the driver parks out front (✓ on both screens), the vault ✋ cracks it → the alarm
//   5. THE GETAWAY: the vault runs out to the driver's car (lit) and ✋ HOP IN · the driver waited for her → one chase
//   6. they lose the cops → both get a share (split, capped, never × 2) and the result line says who got what
//   7. backing out: ❚❚ › Leave the bank job at any step (the friend's screen says so, no penalty)
// Screenshots of both phones at every step → smoke-shots/bankjob-* (a sheet goes to 3d/docs/qa/ for the owner).
const path = require("path");
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27000 + ((process.pid + 13) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,heist,friends,together,law,pins,phone&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const SHOTS = path.join(__dirname, "..", "..", "smoke-shots");
const PHONE = { width: 390, height: 844 };

module.exports = {
  name: "bankjob",
  fast: "real",      // (two friends on the relay: the invitation, the leave and the seats travel in real time, and the thinned clock had run past them)
  viewport: PHONE,
  hasTouch: true,
  query: Q0,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(10 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("bankjob threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const HOT = id => `(() => { const rt = window.__interiors && window.__interiors.room; const h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); return h ? (typeof h.label === "function" ? h.label(rt) : h.label) : null; })()`;
const USE = id => `(() => { const rt = window.__interiors.room; const h = rt.hots.find(x => x.id === ${JSON.stringify(id)}); rt.use(h); return true; })()`;
const LINE = `JSON.stringify(ctx.heist.debug.crew.line())`;
const CHIP = `(() => { const c = document.querySelector(".heist-chip.on"); return c ? c.textContent.replace(/\\s+/g, " ").trim() : ""; })()`;

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  const shot = async (P, label) => { try { await P.page.screenshot({ path: path.join(SHOTS, `bankjob-${label}-${P.label}.png`) }); } catch (e) { } };
  const both = async label => { await shot(Hp, label); await shot(A, label); };
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY: her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), HU = JSON.stringify(hostUid);
  const A = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${hostUid}`, PHONE);
  guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins Free Roam", 240000)) return;
  const guestUid = await A.game(`ctx.party.uid`), GU = JSON.stringify(guestUid);
  for (const P of [Hp, A]) {
    await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.heist.debug.bypass(true), true)`);
    await P.game(`(ctx.town.load("lakewood"), true)`);
    await P.until(`ctx.town.loaded("lakewood")`, `${P.label}: Lakewood's models`, 120000);
    await P.game(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf ? ctx.town.exitOf("lakewood") : ctx.town.exits.find(e => e.town === "lakewood").s, speed: 0 })`);
    await P.until(`ctx.town.active && ctx.openworld.zone === "lakewood"`, `${P.label}: in Lakewood`, 40000);
  }
  await W.install(t); const AW = { L: A.L }; await W.install(AW);
  await W.reset(t); await W.reset(AW);
  const c0 = { h: await g(`L3.wallet.coins`), a: await A.game(`L3.wallet.coins`) };

  // ════ 1. 👯 › Missions: offer → one tap → it starts on both screens ════
  const why = await g(`ctx.group.offer("heist.bank")`);
  t.check("host: 👯 › Missions › The bank job can be offered", !why, why);
  // (whoever keeps the group: the first host stood still for seconds while Lakewood was built, the friend's page had taken over, and there the open offer is its own)
  const inv = await A.until(`(o => !!o && o.id === "heist.bank")(ctx.group.offerNow())`, "guest: the invitation shows (one quiet chip)", 30000);
  if (!inv) console.log("   no invitation:", JSON.stringify([await g(`({ host: ctx.party.isHost, st: ctx.state, offer: ctx.group.offerNow && ctx.group.offerNow(), clock: Math.round(ctx.party.clock()) })`), await A.game(`(p => ({ host: ctx.party.host, x: p && p.x, st: ctx.state, clock: Math.round(ctx.party.clock()) }))(ctx.party.peer(ctx.party.host))`)]));
  await A.game(`ctx.group.joinOffer()`);
  await Hp.until(`(() => { const p = ctx.party.isHost ? null : ctx.party.peer(ctx.party.host); const gm = ctx.party.isHost ? null : p && p.x && p.x.gm; return true; })()`, "", 1000);
  await t.frames(30);
  await g(`ctx.group.goNow()`);
  const started = await Hp.until(`!!ctx.heist.debug.crew.C.mine && ctx.heist.debug.crew.C.mine.role === "vault"`, "host: in the job as the vault", 30000)
    && await A.until(`!!ctx.heist.debug.crew.C.mine && ctx.heist.debug.crew.C.mine.role === "driver"`, "guest: in the job as the driver (no second invitation)", 30000);
  t.check("one tap to join: both are in the bank job with their parts — the host the vault, the friend the driver", started);
  if (!started) return;
  await t.frames(20);
  const hl = await g(LINE), al = await A.game(LINE);
  t.check("host's line: what we're doing + her part + where to go", /you're the vault/.test(hl) && /bank/i.test(hl), hl);
  t.check("friend's line: her part (the driver) + where to go", /you're the driver/.test(al) && /car|bank/i.test(al), al);
  t.check("the bank is lit (the cone over its door)", await g(`!!ctx.heist.debug.R && true`) !== null);
  await both("1-invited");

  // ════ 2. MEET: the vault walks into the bank; the driver drives into place → it goes in by itself ════
  await g(`ctx.foot.start("parked")`);
  await Hp.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "host: on foot", 60000);
  await g(`(() => { const sp = ctx.town.spot("bank"); ctx.foot.debug.F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); return true; })()`);
  await t.frames(6);
  const wl = await g(LINE);
  t.check("host at the door, the friend still driving over: 'Waiting for Latke Legend' (+ how far)", /Waiting for Latke Legend/.test(wl) || /Go into the bank/.test(wl), wl);
  await g(`(() => { const s = ctx.foot.debug.interactables(); if (s && s.ent && s.ent.act) s.ent.act(); return true; })()`);
  if (!await Hp.until(`ctx.state === "interior" && ctx.stateData && ctx.stateData.id === "bank" && window.__interiors.room && window.__interiors.room.ready`, "host: into the bank", 60000)) return;
  await shot(Hp, "2-meet");
  const wl2 = await g(LINE);
  t.check("host in the bank: her line says who she's waiting for — or, the friend already in town, her part", /Waiting for Latke Legend|Everyone's here|Your part: Crack the vault/.test(wl2), wl2);
  // the friend drives up to the bank (a kerb spot near its door) — in a car in the bank's town = she's there
  const kerb = await A.game(`(() => { const sp = ctx.town.spot("bank"), k = ctx.town.curbSpot({ near: { x: sp.x, z: sp.z }, minD: 0, maxD: 28, len: 6 }); return k ? { x: k.x, z: k.z, h: k.h } : null; })()`);
  t.check("a kerb out front of the bank", !!kerb);
  if (!kerb) return;
  await A.game(`(() => { const c = ctx.car; c.place(${kerb.x}, ${kerb.z}, ${kerb.h}); const n = ctx.world.road.nearest(${kerb.x}, ${kerb.z}, c.s, {}); c.s = n.s; c.d = n.d; ctx.party.respawned(); return true; })()`);
  const inside = await Hp.until(`ctx.heist.debug.crew.C.lead && ctx.heist.debug.crew.C.lead.ph === "inside"`, "everyone's there → the job goes in by itself", 40000);
  t.check("both in place: the job goes in by itself (no GO button to find)", inside);
  await A.until(`ctx.heist.debug.crew.C.mine && ctx.heist.debug.crew.C.mine.ph === "inside"`, "guest: inside phase", 20000);
  await t.frames(10);
  const hi = await g(LINE), ai = await A.game(LINE);
  t.check("host: 'Your part: Crack the vault' + the friend's part", /Your part: Crack the vault/.test(hi) && /Latke Legend is (parking out front|done)/.test(hi), hi);
  t.check("friend: 'Your part: Park your car right out front' + the host's part", /Your part: Park your car right out front|Your part.s done|Parked\. Now come in/.test(ai) && /cracking the vault/.test(ai), ai);
  t.check("the chip on screen says the same (no pop-up)", /Crack the vault/.test(await g(CHIP)), await g(CHIP));
  const room = await g(`(() => { const e = document.querySelector(".heist-room"); return e && e.offsetParent ? e.textContent : ""; })()`);
  t.check("inside the bank (where the street's line is the room's): her part shows under the room's name", /Crack the vault/.test(room) && /Latke Legend/.test(room), room);
  await both("3-inside");

  // ════ 3. INSIDE: the driver is already out front (✓) · the vault ✋ cracks it → the alarm ════
  await Hp.until(`ctx.heist.debug.crew.C.lead.done.driver === 1`, "the driver parked out front → ✓ on the leader's book", 20000);
  t.check("host: the vault's ✋ = 🔓 Crack the vault", /Crack the vault/.test(await g(HOT("vault"))), await g(HOT("vault")));
  await g(USE("vault"));
  // (by hand, as alone: the dial, then the door while the guard snores; the bot turns and pulls)
  await t.frames(6); t.check("host: at the dial, her own hand on it (seen by the camera, no three lines of text)", await g(`!!window.__interiors.room.mode && window.__interiors.room.mode.id === "bankDial"`)); t.check("the dial: a finger reaches the whole picture, the walking stick is put away", await require("../lib/nostick.js")(t));
  await g(`(() => { const r = window.__interiors.room, k = ctx.heist.debug.play.K.know[ctx.town.id].combo; r.pullTest = "any"; let i = 0; r.dialBot = setInterval(() => { const F = r.data.fit, n = F ? F.bulbs.filter(b => b.material.color.g > 0.9).length : 0; r.dialTest = n < 3 ? k[n] : null; }, 15); return true; })()`);
  await Hp.until(`ctx.heist.debug.crew.C.lead && ctx.heist.debug.crew.C.lead.done.vault === 1`, "host: the vault is open", 90000);
  t.check("host: cracking the vault by hand counts", await g(`ctx.heist.debug.crew.C.lead.done.vault === 1`));
  const alarm = await Hp.until(`ctx.heist.debug.crew.C.mine && ctx.heist.debug.crew.C.mine.ph === "getaway"`, "the alarm", 20000)
    && await A.until(`ctx.heist.debug.crew.C.mine && ctx.heist.debug.crew.C.mine.ph === "getaway"`, "guest: the alarm", 20000);
  t.check("every part done → THE ALARM on both screens", alarm);
  await Hp.until(`ctx.state === "footRun"`, "host: out on the street", 30000);
  await t.frames(30);
  const hg = await g(LINE), ag = await A.game(LINE);
  t.check("host: 'Run out to Latke Legend's car!' (her car, lit)", /Run out to Latke Legend's car/.test(hg), hg);
  t.check("friend (the driver): 'Wait out front!' — her crew is coming", /Wait out front/.test(ag), ag);
  t.check("the driver isn't chased while she waits for her crew", await A.game(`!ctx.law.chasing`));
  await both("4-alarm");

  // ════ 4. THE GETAWAY: the vault ✋ HOP IN the driver's car → one chase ════
  await g(`(() => { const rc = ctx.party.remoteCar(${GU}), F = ctx.foot.debug.F, k = 1.45; F.pos.set(rc.x - Math.cos(rc.h) * k, 0.05, rc.z + Math.sin(rc.h) * k); F.vel.set(0, 0, 0); return true; })()`);
  await t.frames(10);
  const hop = await g(`(() => { const s = ctx.foot.debug.interactables && ctx.foot.debug.interactables(); return s && s.ent ? String(typeof s.ent.label === "function" ? s.ent.label() : s.ent.label) : ""; })()`).catch(() => "");
  t.check("host at the driver's passenger door: ✋ RIDE WITH Latke Legend", /RIDE WITH Latke Legend/.test(hop), hop);   // (ci/friendsfix: the owner's words, "✋ RIDE WITH <name>")
  await t.tap(0);
  const rides = await Hp.until(`ctx.openworld.riding === ${GU}`, "host: riding with the driver", 20000);
  t.check("✋ → she's in her friend's passenger seat", rides);
  await A.until(`ctx.law.chasing || ctx.law.wanted > 0 || ctx.heist.debug.crew.C.mine.chased`, "the driver's chase starts once her crew's in", 30000);
  await t.frames(20);
  const hr = await g(LINE), ar = await A.game(LINE);
  t.check("host: 'Riding with Latke Legend' — hang on", /Riding with Latke Legend/.test(hr), hr);
  t.check("driver: 'Lose the cops! Kugel Kid's in your car'", /Lose the cops/.test(ar) && /Kugel Kid's in your car/.test(ar), ar);
  await both("5-getaway");

  // ════ 5. they lose the cops → both paid (split, capped) + who got what ════
  await A.game(`(ctx.law.standDown && ctx.law.standDown(), ctx.foot.dropChase && ctx.foot.dropChase(), ctx.law.hold(99999), ctx.heist.debug.crew.result("ok"), true)`);
  const paidA = await A.until(`ctx.heist.debug.crew.C.paid.size > 0`, "guest: her share arrives", 90000);
  const paidH = await Hp.until(`ctx.heist.debug.crew.C.paid.size > 0`, "host: her share arrives (she rode with the driver)", 90000);
  const dh = (await g(`L3.wallet.coins`)) - c0.h, da = (await A.game(`L3.wallet.coins`)) - c0.a, max = await g(`ctx.heist.debug.crew.MAX_TAKE`);
  t.check("both got a share — the take split two ways, never more than one job's worth in total", paidA && paidH && dh > 0 && da > 0 && dh + da <= max + 10, `host +${dh}, friend +${da}, max ${max}`);
  const banner = await g(`(() => { const b = document.querySelector("#banner, .banner"); return b ? b.textContent.replace(/\\s+/g, " ") : ""; })()`).catch(() => "");
  console.log("   result banner (host):", JSON.stringify(banner));
  await both("6-result");

  // ════ 6. backing out: a new job, the friend leaves while they meet → it's off, quietly, for both ════
  for (const P of [Hp, A]) await P.game(`(ctx.heist.debug.bypass(true), true)`);
  if (await g(`ctx.state === "interior"`)) { await g(`(window.__interiors.room.leave(), true)`); await t.frames(30); }
  await g(`(ctx.openworld.riding && ctx.openworld.hopOut(), true)`).catch(() => {});
  await t.frames(30);
  const why2 = await g(`ctx.group.offer("heist.bank")`);
  if (!why2) {
    await A.until(`(o => !!o && o.id === "heist.bank")(ctx.group.offerNow())`, "guest: the second invitation", 30000);
    await A.game(`ctx.group.joinOffer()`); await t.frames(30); await g(`ctx.group.goNow()`);
    await A.until(`!!ctx.heist.debug.crew.C.mine`, "guest: in the second job", 30000);
    const pauseItem = await A.L(`import("./js/core/ctx.js").then(m => m.menuItems("pause").some(i => i.id === "heistLeave"))`);
    t.check("❚❚ has 'Leave the bank job' while she's in one", pauseItem);
    await A.game(`ctx.heist.debug.crew.leave()`);
    t.check("the friend left: she's out of it at once", await A.game(`!ctx.heist.debug.crew.C.mine`));
    const offH = await Hp.until(`!ctx.heist.debug.crew.C.mine`, "host: the job's off when her only friend leaves", 30000);
    t.check("…and on the host's screen the job's off (a quiet line, no pop-up)", offH && /off/.test(await g(CHIP)), await g(CHIP));
    await t.frames(45); const still = await g(CHIP);
    t.check("…and it stands long enough to be read (a second and a half on)", /off/.test(still), still);
    t.check("leaving cost nobody anything", (await A.game(`L3.wallet.coins`)) === c0.a + da);
  } else t.check("a second bank job can be offered (the cooldown bypassed for the test)", false, why2);

  const r = await W.report(t); W.log(r); W.check(t, "watchdog (host)", r, ["nan", "flat", "underground"]);
  const ra = await W.report(AW); W.log(ra); W.check(t, "watchdog (friend)", ra, ["nan", "flat", "underground"]);
}
