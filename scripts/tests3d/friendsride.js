// 🚗 RIDE WITH A FRIEND BY WALKING UP TO HER CAR (ci/friendsfix; the owner, 2026-11-29: "should be easier to join a friend's car
// by just tapping on it near it rather going through the phone"). Two real phone pages (412 × 915, fingers) against the LOCAL
// relay (never production), already friends, out in the everyone world, NOT in a group:
//   • B on foot right beside A's stopped car → ✋ reads "🚗 RIDE WITH <A>" (no phone, no menu)
//   • A's "who can join me" = always → one ✋ and B is in A's passenger seat (in A's group)
//   • = ask me → ONE quiet chip on A's screen; A ✓ → B rides
//   • = nobody → a one-line no on B's screen, nobody joins
//   • A's car going faster than a crawl → no RIDE prompt (nobody is teleported into a moving car)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 33000 + (process.pid % 20000);
const Q = `&enable=all&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const VP = { width: 412, height: 915 };

module.exports = {
  name: "friendsride",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: VP,
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(12 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("friendsride threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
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
  // out again, out of the group
  await B.game(`(ctx.openworld.stopRide && ctx.openworld.stopRide(), true)`); await B.frames(20);
  await B.game(`(ctx.party.active && ctx.group.leave(), true)`); await A.game(`(ctx.party.active && ctx.group.leave(), true)`);
  await B.until(`!ctx.party.active`, "B: out of the group", 30000); await A.until(`!ctx.party.active`, "A: out of the group", 30000);
  // ── ask me: one quiet chip on A; ✓ → B rides ──
  await A.game(`(ctx.friends.join = "ask", true)`);
  await A.game(CAR_AT(S_A, 5.25)); await A.frames(20);
  if (await B.game(`ctx.state !== "footRun"`)) { await B.game(`(ctx.foot.start("parked", { noIntro: true }), true)`); await B.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "B: on foot again", 30000); }
  await nextToA();
  if (!await B.until(`/RIDE WITH/.test(${LABEL})`, "B: RIDE WITH again", 60000)) console.log("   diag:", JSON.stringify(await diag(A, B)));
  await B.game(`(ctx.together.debug.ride.S.near && ctx.together.debug.ride.ride(ctx.together.debug.ride.S.near), true)`);
  const asked = await A.until(`ctx.friends.joinAsks().length === 1`, "A: B's ask (one chip)", 60000);
  // (the chip looks for an ask a few times a second, not every frame — and not while a pop-up may not show: up to 5 s, and why if not)
  if (asked && !await A.until(`(() => { const c = document.getElementById("frChip"); return !!c && c.offsetParent !== null && /wants to join/.test(c.textContent); })()`, "A: the chip shows", 5000))
    console.log("   no chip:", JSON.stringify(await A.L(`import("./js/hud.js").then(H => { const c = document.getElementById("frChip"); return { blocked: H.popupsBlocked(), phone: !!(__lulu3d.ctx.phone && __lulu3d.ctx.phone.isOpen), chip: c && [c.style.display, c.textContent, c.offsetParent !== null], state: __lulu3d.state, objective: (document.querySelector("#slot-center") || {}).textContent }; })`)));
  const chip = await A.L(`(() => { const c = document.getElementById("frChip"); return c && c.offsetParent !== null ? c.textContent : ""; })()`);
  t.check("A = ask me: ONE quiet chip on A (no pop-up)", asked && /wants to join/.test(chip), chip);
  if (asked) {
    // (✓ right on the chip — one tap, no phone)
    const tapped = await A.L(`(() => { const b = document.querySelector('#frChip .frAns[data-yes="1"]'); if (!b) return false; b.click(); return true; })()`);
    t.check("…the chip has its own ✓ (one tap, no phone)", tapped && !(await A.game(`!!(ctx.phone && ctx.phone.isOpen)`)));
    t.check("…A ✓ → B rides with A", await B.until(`ctx.party.active && !!ctx.openworld.riding`, "B: riding (ask me)", 120000));
  }
  await B.game(`(ctx.openworld.stopRide && ctx.openworld.stopRide(), true)`); await B.frames(20);
  await B.game(`(ctx.party.active && ctx.group.leave(), true)`); await A.game(`(ctx.party.active && ctx.group.leave(), true)`);
  await B.until(`!ctx.party.active`, "B: out of the group", 30000); await A.until(`!ctx.party.active`, "A: out of the group", 30000);
  // ── nobody: a one-line no ──
  await A.game(`(ctx.friends.join = "nobody", true)`);
  await A.game(CAR_AT(S_A, 5.25)); await A.frames(20);
  if (await B.game(`ctx.state !== "footRun"`)) { await B.game(`(ctx.foot.start("parked", { noIntro: true }), true)`); await B.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "B: on foot again", 30000); }
  await nextToA();
  if (!await B.until(`/RIDE WITH/.test(${LABEL})`, "B: RIDE WITH (nobody)", 60000)) console.log("   diag:", JSON.stringify(await diag(A, B)));
  const r = await B.L(`import("./js/features/together/hopfriend.js").then(m => m.rideDebug.S.near ? m.rideDebug.ride(m.rideDebug.S.near) : "none")`);
  await B.frames(20);
  t.check("A = nobody: B isn't let in (no group), she's told in one line", r === false && !(await B.game(`ctx.party.active`)), String(r));
  // ── A on a run with its own goal (the Shabbos Rush / a Story Trip): "always" doesn't pull her out — she's busy ──
  await A.game(`(ctx.friends.join = "always", window.__mode0 = ctx.G.mode, ctx.G.mode = "shabbos", true)`);
  await nextToA();
  await B.until(`/RIDE WITH/.test(${LABEL})`, "B: RIDE WITH (A on the rush)", 60000);
  const rb = await B.L(`import("./js/features/together/hopfriend.js").then(m => m.rideDebug.S.near ? m.rideDebug.ride(m.rideDebug.S.near) : "none")`);
  await B.frames(20);
  t.check("A on the Shabbos Rush (her own goal): \"always\" doesn't end it — B is told she's busy, nobody joins", rb === false && !(await B.game(`ctx.party.active`)) && !(await A.game(`ctx.party.active`)) && (await A.game(`ctx.state`)) === "playing", String(rb));
  await A.game(`(ctx.G.mode = window.__mode0, ctx.friends.join = "nobody", true)`);

  // ── a moving car: no RIDE ──
  // (kept driving at 12 m/s by the test autopilot — one push of speed coasted down to a crawl before B looked)
  await A.game(`(ctx.banter.autopilot = { d: 5.25, speed: 12 }, true)`);
  await A.until(`ctx.car.speed > 9`, "A: driving", 30000);
  let ridePrompt = "";
  for (let i = 0; i < 4; i++) { await nextToA(); await B.frames(10); const L = await B.game(LABEL); if (/RIDE WITH/.test(L)) ridePrompt = L; }
  t.check("A's car going faster than a crawl: no RIDE prompt", !ridePrompt, ridePrompt || await B.game(LABEL));
  await A.game(`(ctx.banter.autopilot = null, ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, true)`);
  // ── 🙈 B appears offline → A's screen no longer knows which ghost is B (no 👯 name, no RIDE) ──
  // (a player who is DRAWN and known as a friend — by her relay id or her session tag. B's old entry may stay in the
  //  list for a few seconds after she left it, told to vanish: nothing is drawn for it, no name, no ✋)
  const KNOWN = `import("./js/features/friends/bell.js").then(bl => Object.values(__lulu3d.ctx.mp._debug.peers).some(p => p.onScreen && !!bl.fidByMp(p.id, p.sid)))`;
  const knew = await A.L(KNOWN);
  const id0 = await B.game(`ctx.mp.myId`);
  await B.game(`(ctx.friends.hidden = true, true)`);
  await B.until(`ctx.mp.connected && ctx.mp.myId && ctx.mp.myId !== ${JSON.stringify(id0)}`, "B: a fresh ghost once she's offline", 60000);
  await A.frames(60);
  const still = await A.L(KNOWN);
  t.check("🙈 B appears offline: A's screen stops putting B's name on her (no 👯 label, no ✋ RIDE)", knew && !still, JSON.stringify({ knew, still }));
  await B.game(`(ctx.friends.hidden = false, true)`);
  let again = false;
  for (let i = 0; i < 40 && !again; i++) { again = await A.L(KNOWN); if (!again) await new Promise(res => setTimeout(res, 1500)); }
  t.check("…back online: A knows her again", again);

  // ── with a CONTROLLER (A's page holds the fake pad): A on foot beside B's stopped car, ✋ = the pad's A / ✕ → A rides ──
  await A.game(`(ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, true)`);
  await B.game(`(ctx.friends.join = "always", true)`);
  if (await B.game(`ctx.state === "footRun"`)) { const fp = await B.game(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`); await B.game(`(ctx.foot.drive({ own: true, x: ${fp.x}, z: ${fp.z}, h: 0 }), true)`); }
  await B.until(`ctx.state === "playing"`, "B: back in her car", 30000);
  await B.game(HOLD); await B.game(CAR_AT(S_A + 60, 5.25)); await B.frames(20);
  await A.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  if (!await A.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "A: on foot", 30000)) return;
  const pb = await B.game(`({ x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h })`);
  let near = false;
  for (const [ox, oz] of [[-2.4, 0], [2.4, 0], [0, -3.1]]) {
    await A.game(`(() => { const F = ctx.foot.debug.F, h = ${pb.h}, c = Math.cos(h), s = Math.sin(h); F.pos.set(${pb.x} + c * ${ox} + s * ${oz}, 0.05, ${pb.z} - s * ${ox} + c * ${oz}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
    await A.frames(8);
    if (await A.game(`Math.hypot(ctx.foot.pos.x - ${pb.x}, ctx.foot.pos.z - ${pb.z}) < 3.2`)) { near = true; break; }
  }
  const seenA = near && await A.until(`/RIDE WITH/.test(${LABEL})`, "A: ✋ RIDE WITH beside B's car", 60000);
  if (!seenA) console.log("   diag (A beside B's car):", JSON.stringify({ near, ...(await diag(B, A)) }));
  if (seenA) await T.tap(0);
  t.check("with a controller: ✋ (A / ✕) beside a friend's stopped car → riding with her", seenA && await A.until(`ctx.party.active && !!ctx.openworld.riding`, "A: riding with B (controller)", 120000));
  // ── 🚫 A blocks B while they're together (A riding in B's car) → A steps out of the group, her own run goes on ──
  if (await A.game(`ctx.party.active`)) {
    const fb = await A.game(`ctx.friends.list[0] && ctx.friends.list[0].f`);
    await A.game(`(ctx.friends.block(${JSON.stringify(fb)}, "Latke Legend"), true)`);
    const out = await A.until(`!ctx.party.active && !ctx.openworld.riding`, "A: out of the group after blocking B", 30000);
    t.check("🚫 blocking a friend you're in a group with → you leave that group (your run goes on, no lobby)", out && /playing|footRun/.test(await A.game(`ctx.state`)) && (await A.game(`ctx.friends.list.length`)) === 0, await A.game(`ctx.state`));
  }
}
