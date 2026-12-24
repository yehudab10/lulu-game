// 🛸🚗 A friend in the seat of a Luftmensch: B walks up to A's car, gets in, and goes up with her: on B's screen she sits in it, in the air, and so does her lens; then down, and out on her feet.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 33000 + ((process.pid + 77) % 20000);
const Q = `&enable=all&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const VP = { width: 844, height: 390 };
module.exports = {
  name: "roadsterride", fast: "real", viewport: VP, hasTouch: true, query: Q,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink", "tushla_luft"], selectedSkin: "tushla_luft", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT); setWallCap(8 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("roadsterride threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const g of pages) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } } relay.kill(); }
  },
};
const S_A = 1500;
let T = null;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`;
const CAR_AT = (s, d) => `(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(${s}); ctx.cam.snap(); return true; })()`;
const LABEL = `((ctx.foot.debug.interactables && ctx.foot.debug.interactables()) || {}).label || ""`;

async function drive(P, s, d) {
  await P.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await P.until(`ctx.state === "playing"`, `${P.label}: driving`, 120000)) return false;
  await P.game(HOLD); await P.game(CAR_AT(s, d));
  return P.until(`ctx.mp && ctx.mp.connected && ctx.mp.room === "lobby"`, `${P.label}: online (everyone)`, 120000);
}

// (why no RIDE: who B sees, who B knows is whose)
async function diag(A, B) {
  const a = await A.game(`({ my: ctx.mp.myId, room: ctx.mp.room, st: ctx.state, car: [ctx.car.pos.x, ctx.car.pos.z], party: !!ctx.party.active })`);
  const b = await B.L(`import("./js/features/friends/bell.js").then(bl => { const ctx = __lulu3d.ctx, P = ctx.mp._debug.peers; return { my: ctx.mp.myId, room: ctx.mp.room, st: ctx.state, ph: ctx.foot.phase, f: ctx.foot.pos ? [ctx.foot.pos.x, ctx.foot.pos.z] : null, party: !!ctx.party.active,
    peers: Object.keys(P).map(k => { const p = P[k]; return { k, id: p.id, on: !!p.onScreen, m: p.m, in: p.in, w: [p.ws, p.wd], fid: bl.fidByMp(p.id || k) }; }),
    seen: [...bl.seen].map(([f, v]) => ({ f: f.slice(0, 6), on: v.on, m: v.m, age: Date.now() - v.at })),
    want: ctx.together.debug.ride.S.want, cars: ctx.together.debug.ride.friendCars() }; })`);
  return { a, b };
}

async function body(t, pages) {
  T = t;
  const A = hostPage(t);
  if (!await drive(A, S_A, 5.25)) return;
  const B = await guestPage(t, "B", { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, VP);
  pages.push(B);
  if (!await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000)) return;
  if (!await drive(B, S_A - 30, 5.25)) return;
  // already friends: swap cards + one shared secret (what the 🤝 handshake ends with)
  const card = P => P.L(`import("./js/features/friends/handshake.js").then(m => m.myCard())`);
  const ca = await card(A), cb = await card(B);
  const secret = await A.L(`import("./js/features/friends/crypto.js").then(m => m.b64(crypto.getRandomValues(new Uint8Array(32))))`);
  await A.L(`import("./js/features/friends/store.js").then(m => m.addFriend(${JSON.stringify(cb)}, ${JSON.stringify(secret)}))`);
  await B.L(`import("./js/features/friends/store.js").then(m => m.addFriend(${JSON.stringify(ca)}, ${JSON.stringify(secret)}))`);
  t.check("A and B are friends", (await A.game(`ctx.friends.list.length`)) === 1 && (await B.game(`ctx.friends.list.length`)) === 1);
  await A.until(`ctx.friends.debug().bell.open`, "A: doorbell open", 30000);
  await B.until(`ctx.friends.debug().bell.open`, "B: doorbell open", 30000);
  await A.game(`ctx.friends.check()`); await B.game(`ctx.friends.check()`);
  // B walks up to A's stopped car
  await B.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  if (!await B.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "B: on foot", 30000)) return;
  // (beside A's car: left, right, behind — whichever she can stand on: after a ride her OWN car is parked right there
  //  and pushes her out of it)
  const nextToA = async () => {
    const pa = await A.game(`({ x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h })`);
    for (const [ox, oz] of [[-2.4, 0], [2.4, 0], [0, -3.1], [0, 3.1], [-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6], [-2.9, 0], [2.9, 0]]) {
      await B.game(`(() => { const F = ctx.foot.debug.F, h = ${pa.h}, c = Math.cos(h), s = Math.sin(h); F.pos.set(${pa.x} + c * ${ox} + s * ${oz}, 0.05, ${pa.z} - s * ${ox} + c * ${oz}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
      await B.frames(8);
      const d = await B.game(`Math.hypot(ctx.foot.pos.x - ${pa.x}, ctx.foot.pos.z - ${pa.z})`);
      // (…and where RIDE is the nearest ✋: after a ride her own car stands right beside A's, and its GET IN is nearer on that side)
      if (d < 3.2 && /RIDE WITH/.test(await B.game(LABEL))) return d;
    }
    return -1;
  };
  await nextToA();
  const seen = await B.until(`(() => { const L = ${LABEL}; return /RIDE WITH/.test(L); })()`, "B: ✋ RIDE WITH shows beside A's car", 60000);
  if (!seen) console.log("   diag:", JSON.stringify(await diag(A, B)));
  const lbl = await B.game(LABEL);
  t.check(`beside a friend's stopped car: ✋ "${lbl}"`, seen && /RIDE WITH Kugel Kid/.test(lbl), lbl);
  await B.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), true)`);
  // ── always: one ✋ → in her passenger seat ──
  await A.game(`(ctx.friends.join = "always", true)`);
  // (held for a few game frames: a slow page can miss a 60 ms press between two frames)
  const HAND = ev => `(() => { const b = document.getElementById("tx_foot_hand"); if (!b) return false; b.dispatchEvent(new PointerEvent("${ev}", { bubbles: true, pointerId: 9, pointerType: "touch" })); return true; })()`;
  await B.L(HAND("pointerdown")); await B.frames(4); await B.L(HAND("pointerup"));
  const rode = await B.until(`ctx.party.active && ctx.openworld && !!ctx.openworld.riding`, "B: riding with A (always)", 120000);
  t.check("A = always: one ✋ → B is in A's group, in her passenger seat (no phone, no menu)", rode && (await B.game(`ctx.party.players.length`)) === 2);
  t.check("…and the phone never opened", !(await B.game(`!!(ctx.phone && ctx.phone.isOpen)`)));
  await A.frames(20); const y0 = await B.game(`ctx.camera.position.y`);
  await A.game(`(window.__up = setInterval(() => { const c = __lulu3d.ctx, F = c.roadster.debug.fly, J = c.play.jump; F.F.T.air = 1; if (!J.pilot) F.lift(); else { J.y = Math.max(J.y, 4); J.vy = Math.max(J.vy, 0.5); J.vx = J.vz = 0; } }, 15), true)`);
  const upB = await B.until(`(() => { let y = 0; ctx.scene.traverse(o => { if (o.name === "Luft_jet" && o.visible && o.parent) y = Math.max(y, o.parent.position.y); }); return y > 2; })()`, "B: up with her", 30000); await B.frames(40);
  const y1 = await B.game(`ctx.camera.position.y`); t.check("they go up: on B's screen the car is in the air and her lens goes with it", upB && y1 > y0 + 1, JSON.stringify([y0, y1, upB, await A.game(`[ctx.play.jump.y, !!ctx.play.jump.pilot, ctx.car.skinKey, ctx.state, ctx.party.activity && ctx.party.activity.k]`), await B.game(`(rc => rc && [rc.shown, rc.v.skin, rc.v.root.position.y])(ctx.party.remoteCar(ctx.openworld.riding))`)])); await B.page.screenshot({ path: "smoke-shots/3d-roadsterride-B.png" }).catch(() => {}); await t.shot("A");
  t.check("up there nobody gets out", await B.game(`ctx.openworld.hopOut() === false && !!ctx.openworld.riding`)); await A.game(`(clearInterval(window.__up), true)`); await A.until(`!ctx.play.jump.pilot`, "A: down", 20000); await A.game(`(ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, true)`); await B.frames(20);
  await B.until(`(rc => rc && rc.v.root.position.y < 0.3)(ctx.party.remoteCar(ctx.openworld.riding))`, "B: down with her", 20000); await B.game(`(ctx.openworld.hopOut(), true)`);
  t.check("down again: B gets out", await B.until(`!ctx.openworld.riding && /footRun|playing/.test(ctx.state)`, "B: out", 30000));
}
