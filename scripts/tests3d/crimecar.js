// 🚗 ci/crimefix — THE CAR THAT "REVERSES" WHEN SHE GETS IN OR OUT (owner, 2026-11-29: "when entering a car or leaving a
// car for diff types of crimes to commit it seems like the car reverses kinda"). Two real pages in one party (the host on a
// PHONE viewport with touch), both in Lakewood: she drives up to the kerb, stops with the real controls, gets out with
// ✋ (the "Get out & walk" prompt), walks off, walks back and ✋ gets in, then leaves her hands off. Recorded every few
// frames on BOTH screens: where her car is (her own screen: the car / the parked stub; the friend's: her car as drawn + her
// parked car). A car she leaves stays exactly where she left it; a car she gets into doesn't move until she drives it.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27000 + ((process.pid + 7) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,heist,partners,crime&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;

module.exports = {
  name: "crimecar",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q0,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("crimecar threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const r2 = v => Math.round(v * 100) / 100;
async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY: her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), HU = JSON.stringify(hostUid);
  const A = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${hostUid}`);
  guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins Free Roam", 240000)) return;
  for (const P of [Hp, A]) {
    await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await P.game(`(ctx.town.load("lakewood"), true)`);
    await P.until(`ctx.town.loaded("lakewood")`, `${P.label}: Lakewood's models`, 120000);
    await P.game(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf ? ctx.town.exitOf("lakewood") : ctx.town.exits.find(e => e.town === "lakewood").s, speed: 0 })`);
    await P.until(`ctx.town.active && ctx.openworld.zone === "lakewood"`, `${P.label}: in Lakewood`, 40000);
  }
  // the guest stands on the bank's pavement watching; the host's car at the kerb a little up the street
  const sp = await g(`ctx.town.spot("bank")`);
  await A.game(`ctx.foot.start("parked")`);
  await A.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "guest: on foot", 60000);
  await A.game(`(() => { const sp = ctx.town.spot("bank"); ctx.foot.debug.F.pos.set(sp.x + sp.nx * 2.5, 0.05, sp.z + sp.nz * 2.5); return true; })()`);
  const kerb = await g(`(() => { const k = ctx.town.curbSpot({ near: { x: ${sp.x}, z: ${sp.z} }, minD: 8, maxD: 60, len: 6 }); return k ? { x: k.x, z: k.z, h: k.h } : null; })()`);
  t.check("a kerb spot by the bank", !!kerb);
  if (!kerb) return;
  // she starts 30 m back down the travel lane (her side of the street), pointing the way the kerb spot points
  const lane = await g(`(() => { const rd = ctx.world.road, n = rd.nearest(${kerb.x}, ${kerb.z}, null, {}), fx = Math.sin(${kerb.h}), fz = Math.cos(${kerb.h});
    const p0 = rd.point(n.s, Math.sign(n.d) * 1.75, {}), x = p0.x - fx * 30, z = p0.z - fz * 30; return { x, z, h: ${kerb.h} }; })()`);
  await g(`(() => { const c = ctx.car; c.place(${lane.x}, ${lane.z}, ${lane.h}); const n = ctx.world.road.nearest(${lane.x}, ${lane.z}, c.s, {}); c.s = n.s; c.d = n.d; ctx.party.respawned(); return true; })()`);
  await A.until(`(() => { const rc = ctx.party.remoteCar(${HU}); return !!rc && rc.shown && !rc.foot; })()`, "guest sees the host's car", 60000);
  await W.install(t); const AW = { L: A.L }; await W.install(AW);
  await W.reset(t); await W.reset(AW);

  const trace = [];
  const mine = () => g(`(() => { const c = ctx.car, pk = ctx.foot && ctx.foot.active ? ctx.foot.parkedCar : null, ref = pk || { x: c.pos.x, z: c.pos.z, h: c.h }, cp = ctx.camera.position, ca = Math.atan2(cp.x - ref.x, cp.z - ref.z), rel = Math.round(((((ca - ref.h - Math.PI) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * 180 / Math.PI); return { cam: rel, st: ctx.state, d: +(c.d || 0).toFixed(2), car: { x: +c.pos.x.toFixed(2), z: +c.pos.z.toFixed(2), h: +c.h.toFixed(3), v: +c.vF.toFixed(2), vis: c.obj.visible }, pk: pk ? { x: +pk.x.toFixed(2), z: +pk.z.toFixed(2), h: +pk.h.toFixed(3) } : null, brake: +L3.input.brake.toFixed(2), gas: +L3.input.throttle.toFixed(2) }; })()`);
  const theirs = () => A.game(`(() => { const rc = ctx.party.remoteCar(${HU}), w = ctx.party._debug.world(${HU}); return { rc: rc && rc.shown ? { x: +rc.x.toFixed(2), z: +rc.z.toFixed(2), h: rc.h != null ? +rc.h.toFixed(3) : null, foot: !!rc.foot } : null, pk: w && w.parked ? { x: +w.parked.x.toFixed(2), z: +w.parked.z.toFixed(2) } : null }; })()`);
  const fmt = r => `${r.label.padEnd(8)} ${String(r.i).padStart(2)} ${r.me.st.padEnd(9)} car ${r.me.car.x},${r.me.car.z} h${r.me.car.h} v${r.me.car.v} d${r.me.d} ${r.me.car.vis ? "vis" : "hid"} cam${r.me.cam}° pk ${r.me.pk ? r.me.pk.x + "," + r.me.pk.z + " h" + r.me.pk.h : "-"} in b${r.me.brake} g${r.me.gas} | friend rc ${r.fr.rc ? r.fr.rc.x + "," + r.fr.rc.z + " h" + r.fr.rc.h + (r.fr.rc.foot ? " FOOT" : "") : "-"} pk ${r.fr.pk ? r.fr.pk.x + "," + r.fr.pk.z : "-"}`;
  const sample = async (label, n, every = 4, shots = 0) => { for (let i = 0; i < n; i++) { const r = { label, i, me: await mine(), fr: await theirs() }; trace.push(r); console.log("   T " + fmt(r)); if (i < shots) await t.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", `crimecar-${label}-${i}.png`) }); await t.frames(every); } };

  const dist = (a, b) => (a && b ? Math.hypot(a.x - b.x, a.z - b.z) : 99);
  const placeAt = (x, z, h) => g(`(() => { const c = ctx.car; c.place(${x}, ${z}, ${h}); const n = ctx.world.road.nearest(${x}, ${z}, c.s, {}); c.s = n.s; c.d = n.d; ctx.party.respawned(); return true; })()`);

  // ══ 1. braking to a stop with the pedal held a moment too long: it STOPS, it doesn't back up the street ══
  await t.hold(7, 1); await t.frames(50); await t.hold(7, 0);
  const v0 = await g(`ctx.car.vF`);
  // (measured on the GAME clock: the page keeps running between the test's looks)
  let tStop = null, minV = 99, tNow = 0;
  await t.hold(6, 1);
  for (let i = 0; i < 400; i++) {
    const r = await g(`({ v: ctx.car.vF, t: ctx.time })`);
    tNow = r.t;
    if (tStop == null && r.v <= 0.6) tStop = r.t;
    if (tStop != null) { minV = Math.min(minV, r.v); if (r.t - tStop > 0.25) break; }      // (well inside the 0.6 s pause, even on a slow machine's big steps)
    await t.frames(1);
  }
  await t.hold(6, 0);
  await sample("released", 6, 4);
  const vAfter = await g(`ctx.car.vF`);
  t.check(`brake held through a stop (from ${v0.toFixed(1)} m/s): it stops there for a moment, no reverse`, v0 > 6 && tStop != null && minV > -0.3, `lowest ${minV.toFixed(2)} m/s in the ${tStop != null ? (tNow - tStop).toFixed(2) : "?"} s after the stop`);
  t.check("…and stays stopped once she lets go (no rolling back)", Math.abs(vAfter) < 0.2, `${vAfter.toFixed(2)} m/s`);
  // a fresh press from a standstill: reverse at once (half a second of game time)
  for (let i = 0; i < 200 && Math.abs(await g(`ctx.car.vF`)) > 0.05; i++) await t.frames(1);
  const t0 = await g(`ctx.time`);
  await t.hold(6, 1);
  let vRev = 0;
  for (let i = 0; i < 400; i++) { const r = await g(`({ v: ctx.car.vF, t: ctx.time })`); vRev = r.v; if (r.t - t0 > 0.5) break; await t.frames(1); }
  await t.hold(6, 0); await t.frames(40);
  t.check("a fresh press from a standstill still reverses", vRev < -0.5, `${vRev.toFixed(2)} m/s`);

  // ══ 2. stopped at the kerb in town: "Get out & walk" → out; the car stays exactly where she left it ══
  await placeAt(kerb.x, kerb.z, kerb.h);
  await t.frames(6);
  const atStop = await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h })`);
  const offered = await t.until(`__lulu3d.ctx.foot && __lulu3d.ctx.foot.offering`, "stopped at the kerb in town: the Get out prompt shows", 8000);
  t.check("stopped at the kerb in town: ✋ Get out & walk is offered (she doesn't have to climb the pavement)", offered, `d = ${await g(`ctx.car.d.toFixed(2)`)}`);
  if (offered) await t.tap(0); else await g(`(ctx.foot.start("droveOff"), true)`);
  await t.until(`__lulu3d.ctx.state === "footRun"`, "she's out", 6000);
  await sample("out", 20, 4, 8);
  const pk = await g(`ctx.foot.parkedCar`);
  t.check("getting out: her car stays exactly where it stopped (my screen)", dist(pk, atStop) < 0.05 && Math.abs(pk.h - atStop.h) < 0.01, `${dist(pk, atStop).toFixed(3)} m`);
  const fpk = (await theirs()).pk;
  t.check("…and on her friend's screen", dist(fpk, atStop) < 0.1, `${dist(fpk, atStop).toFixed(3)} m`);
  // walk 8 m off (her friend watches) and back to the driver's door
  await g(`(() => { const F = ctx.foot.debug.F, pk = ctx.foot.parkedCar; F.pos.set(pk.x + Math.cos(pk.h) * 8, 0.05, pk.z - Math.sin(pk.h) * 8); return true; })()`);
  await sample("away", 8, 4);
  const pk2 = await g(`ctx.foot.parkedCar`);
  t.check("walking off: the parked car hasn't moved", dist(pk2, atStop) < 0.05, `${dist(pk2, atStop).toFixed(3)} m`);

  // ══ 3. ✋ back in: the car doesn't move until she drives it ══
  await g(`(() => { const F = ctx.foot.debug.F, pk = ctx.foot.parkedCar; F.pos.set(pk.x - Math.cos(pk.h) * 1.6, 0.05, pk.z + Math.sin(pk.h) * 1.6); F.vel.set(0, 0, 0); return true; })()`);
  await t.frames(8);
  await t.tap(0);
  await t.until(`__lulu3d.ctx.state === "playing"`, "she's back in", 6000);
  await sample("in", 30, 4, 8);
  const inCar = await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h })`);
  t.check("getting in: the car hasn't moved (2 s hands-off, my screen)", dist(inCar, atStop) < 0.05 && Math.abs(inCar.h - atStop.h) < 0.01, `${dist(inCar, atStop).toFixed(3)} m`);
  const frc = (await theirs()).rc;
  t.check("…and on her friend's screen", frc && !frc.foot && dist(frc, atStop) < 0.1, JSON.stringify(frc));

  // ══ 4. the bank job's cutscene: her car waits out front, it doesn't back away while she's inside ══
  const bankCar = kerb;        // (the kerb spot by the bank: the job starts from wherever she pulled up, its cutscene walks her to the door)
  if (bankCar) {
    await placeAt(bankCar.x, bankCar.z, bankCar.h); await t.frames(6);
    await g(`(ctx.heist.debug.J.bypass = true, ctx.heist.planHeist(ctx.town.id, "classic", "debug"), ctx.heist.debug.job(), true)`);
    await t.until(`__lulu3d.ctx.state === "heistJob"`, "the bank job starts out front", 8000);
    const b0 = await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z })`);
    let far = 0;
    for (let i = 0; i < 30 && await g(`ctx.state === "heistJob"`); i++) { await t.frames(20); far = Math.max(far, dist(await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z })`), b0)); }
    t.check("the bank job: her car waits right where she left it (it used to reverse up the street the whole time)", far < 0.1, `${far.toFixed(2)} m`);
    // (the job's over for this test: no getaway — the job dropped, the chase ended, back to playing)
    await g(`(ctx.heist.debug.J.job = null, ctx.state === "heistJob" && L3.setState("playing"), true)`);
    await t.frames(4);
    await g(`(ctx.law.standDown("test"), ctx.law.clearHeat && ctx.law.clearHeat(""), ctx.law.hold(99999), true)`);
    await t.until(`__lulu3d.ctx.state === "playing" && !__lulu3d.ctx.law.chasing`, "host: back to playing, no chase", 10000);
  } else t.check("a kerb by the bank", false);

  // ══ 5. town crimes with a friend by (the coordinator, 2026-11-29): her crime is HER business — it runs in a party, the
  //       friend SEES it (the cart she rides, as a puppet), she earns / risks nothing from it ══
  for (const P of [Hp, A]) await P.game(`(ctx.crime.debug.force.cop = false, true)`);
  t.check("a party's Free Roam in town: crime is on for both", await g(`ctx.crime.active`) && await A.game(`ctx.crime.active`));
  const hostPays0 = await g(`ctx.crime.debug.log.filter(e => e.ev === "pay").length`), hostCoins0 = await g(`ctx.G.coins`);
  await A.game(`(() => { const o = ctx.crime.debug.CART.obj; ctx.foot.debug.F.pos.set(o.position.x + 0.8, 0.05, o.position.z + 0.8); ctx.foot.debug.F.vel.set(0, 0, 0); return true; })()`);
  await A.frames(4);
  // (my car a little way off, looking at her: the picture shows her cart from my side)
  const cart0 = await A.game(`(o => ({ x: o.position.x, z: o.position.z }))(ctx.crime.debug.CART.obj)`);
  await g(`(() => { const st = ctx.town.curbSpot({ near: { x: ${cart0.x}, z: ${cart0.z} }, minD: 10, maxD: 40, len: 6 }); if (!st) return false; const h = Math.atan2(${cart0.x} - st.x, ${cart0.z} - st.z); ctx.car.place(st.x, st.z, h); ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`);
  await t.frames(6);
  t.check("the friend hops in the shopping cart", await A.game(`ctx.crime.start("cart")`));
  await A.frames(40);
  const cartAt = await A.game(`(o => ({ x: o.position.x, z: o.position.z }))(ctx.crime.debug.CART.obj)`);
  const seenCart = await Hp.until(`ctx.crime.debug.show.puppets().some(p => p.code === 1)`, "host: sees her cart", 15000);
  // (both screens read at the SAME moment: she rolls on while the test waits, and a place read before the wait was 3.0 m old)
  let pup = null, cartNow = cartAt, off = 99;
  for (let k = 0; k < 10 && seenCart && off >= 3; k++) {
    const [p, c] = await Promise.all([g(`ctx.crime.debug.show.puppets().find(p => p.code === 1) || null`), A.game(`(o => ({ x: o.position.x, z: o.position.z }))(ctx.crime.debug.CART.obj)`)]);
    if (p && dist(p, c) < off) { pup = p; cartNow = c; off = dist(p, c); }
    if (off >= 3) await A.frames(5);
  }
  t.check(`…and I see her riding it (her cart drawn on my screen, where she is: ${off.toFixed(1)} m)`, !!pup && off < 3, JSON.stringify({ pup, cartAt: cartNow }));
  for (const P of [Hp, A]) { try { await P.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", `crimecar-cart-${P.label}.png`) }); } catch (e) { /* */ } }
  await A.until(`!ctx.crime.debug.CART.ride`, "guest: the ride ends", 40000);
  await A.frames(10);
  const aPay = await A.game(`ctx.crime.debug.log.filter(e => e.ev === "pay").slice(-1)[0] || null`);
  t.check("the ride pays HER (capped like solo)", !!aPay && aPay.kind === "cart" && aPay.paid > 0, JSON.stringify(aPay));
  t.check("…and me nothing, no charge, no chase", await g(`ctx.crime.debug.log.filter(e => e.ev === "pay").length`) === hostPays0
    && await g(`!(ctx.law.chasing || ctx.foot.chasing)`) && await g(`ctx.G.coins`) === hostCoins0);
  t.check("her cart puppet goes when the ride's over", await Hp.until(`!ctx.crime.debug.show.puppets().some(p => p.code === 1)`, "host: cart puppet gone", 10000));
  const res = await W.report(t); W.log(res);
  W.check(t, "crimecar (host)", res, ["nan", "flat", "underground"]);
  const ra = await W.report(AW); W.log(ra);
  W.check(t, "crimecar (friend)", ra, ["nan", "flat", "underground"]);
}
