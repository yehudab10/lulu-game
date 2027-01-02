// 🎢👭 Coney Island's rides with somebody else (features/coneypark), two real pages on the LOCAL relay (never production):
//   the same train (two seats, one place on the track, hands up seen on the other screen, a seat both sat down in at once),
//   her connection goes in the middle of the ride (her train doesn't jump, she finishes; the seat she left stays empty),
// This file: two STRANGERS (the EVERYONE room). `coneyparkpals`: the same as FRIENDS in a group. `coneyparkmp2` (strangers):
//   the same car of the wheel (across from each other), the same herring race (two lanes, her points on the other screen),
//   and one of them closes the game in the middle of the race: the other plays on and gets her tickets.
const { startRelay, guestPage, hostPage, setWallCap, clockSettled } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
const D = `ctx.coneypark.debug`, S = `${D}.coaster.S`, WS = `${D}.wheel.S`, H = `${D}.skee.debug`;
function make(friends, second = false) {
  let relay = null;
  const name = friends ? "coneyparkpals" : second ? "coneyparkmp2" : "coneyparkmp", PORT = (friends ? 24300 : second ? 26500 : 22100) + (process.pid % 20000);
  const Q = `&enable=coney,town,atmos,world,foot,useit,interiors,decor,clothes,houseitems,multiplayer,together,openworld${friends ? ",party" : ""}&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
  const S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
  const run = async (t, guests) => {
    const A = hostPage(t); A.label = "A";
    const start = async P => { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); return P.until(`["playing", "footRun"].includes(ctx.state)`, "a run starts", 120000); };
    if (!await start(A)) return;
    let more = "";
    if (friends) { await A.game(`(ctx.party.hostRoam(), true)`); if (!await A.until(`ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "Free Roam", 120000)) return; more = `&party=${await A.game(`ctx.party.code`)}&with=${await A.game(`ctx.party.uid`)}`; }
    const B = await guestPage(t, "B", { totalCoins: 200, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q + more, { width: 568, height: 320 }, S3); guests.push(B);
    if (friends) { if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "joins", 240000)) return; }
    else { await B.until(`__lulu3d && __lulu3d.state === "title"`, "boots", 120000); if (!await start(B)) return; if (!await A.until(`ctx.mp.connected`, "online", 60000) || !await B.until(`ctx.mp.connected`, "online", 60000)) return; }
    t.check(friends ? "two friends in a group" : "two strangers: no group on either screen", await A.game(`!!(ctx.party && ctx.party.active)`) === friends);
    for (const [P, x] of [[A, 154], [B, 156]]) {
      await P.game(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.coney.debug.C.force.shut = false, true)`);
      await P.L(`__lulu3d.ctx.coney.go({ x: ${x}, z: 82, h: Math.PI })`);
      if (!await P.until(`ctx.foot.phase === "walk" && ["coaster", "wheel", "skee", "rings", "fink"].every(i => (ctx.coney.attraction(i) || {}).ready)`, "in Coney Island", 60000)) return;
      await clockSettled(P.page);
    }
    if (!friends) for (const P of [A, B]) await P.L(`import("./js/features/multiplayer/ghosts.js").then(m => { window.__eachGhost = m.eachGhost; return true; })`);
    const sees = P => P.until(`${D}.K.others().length === 1`, "sees the other", 60000);
    if (!t.check("each sees the other on the boardwalk", await sees(A) && await sees(B))) return;
    // how far from her the other one is drawn on P's screen, m (measured in one frame)
    const drawn = P => P.game(friends ? `(() => { const u = ctx.party.members().find(u => u !== ctx.party.uid), rc = ctx.party.remoteCar(u), o = rc && rc.walker && rc.walker.obj; if (!o) return null; const v = o.getWorldPosition(new o.position.constructor()); const q = ctx.foot.obj.position; return v.distanceTo(q); })()` : `(() => { let o = null; window.__eachGhost((id, p, g) => { if (g.person) o = g.person.obj; }); if (!o) return null; const v = o.getWorldPosition(new o.position.constructor()); return v.distanceTo(ctx.foot.obj.position); })()`);
    // …and how far her name tag hangs from her feet there
    const tag = P => P.game(friends ? `(() => { const u = ctx.party.members().find(u => u !== ctx.party.uid), rc = ctx.party.remoteCar(u); if (!rc || !rc.walker) return 99; const V = rc.walker.obj.position.constructor; return rc.tag.sp.getWorldPosition(new V()).distanceTo(rc.walker.obj.getWorldPosition(new V())); })()` : `(() => { let d = 99; window.__eachGhost((id, p, g) => { if (!g.person) return; const V = g.person.obj.position.constructor; d = g.tag.getWorldPosition(new V()).distanceTo(g.person.obj.getWorldPosition(new V())); }); return d; })()`);
    const ride = P => P.L(`import("./js/features/coneypark/coaster.js").then(m => m.ride(0))`);
    await A.L(`import("./js/features/coneypark/track.js").then(m => { window.__cpTrain = m.trainAt; return true; })`);
    const both = async (code, what, ms) => (await Promise.all([A.until(code, what, ms), B.until(code, what, ms)])).every(Boolean);

    if (second) return void await rest(t, A, B, { sees, drawn, both, name, guests });
    // ── the same train ──
// (her seat is hers all the way round, on the other screen too: from 40 m out she used to be drawn back at the gate. Every second of the round, asked at once)
    const round = await A.game(`(() => { const K = ${D}.K, O = K.clockInfo.off, was = O.coaster, from = ctx.foot.pos.clone(), who = { getWorldPosition: v => v.copy(from) }, miss = []; let far = 0; for (let s = 0; s < 90; s++) { K.off("coaster", s); const r = ctx.mp.sitSpot(4000, who); if (r) far = Math.max(far, Math.hypot(r.x - from.x, r.z - from.z)); else miss.push(s); } O.coaster = was; return { miss, far: Math.round(far) }; })()`);
    t.check(`a friend's seat goes with the train the whole way round (${round.far} m out)`, !round.miss.length && round.far > 45, `no seat at second ${round.miss.join()}`);
    // (a ride's clock keeps its place when she goes online and catches up with everybody's over up to half a minute, by design: kit.js › tickClock.
    //  Before that a train just gone for A still stood in B's station, B got in, and A took the next)
    if (!await both(`!${D}.K.clockInfo.off.coaster`, "her ride's clock is everybody's", 60000)) return;
    // (both start the moment a train has gone, up on the platform already: a page slower than the other was still walking up the steps when it came in, and took the next one)
    await A.until(`[0, 1].every(k => { const o = {}; __cpTrain(k, ${D}.K.now("coaster"), o); return !o.in; }) && [0, 1].some(k => { const o = {}; __cpTrain(k, ${D}.K.now("coaster"), o); return o.t < 3; })`, "a train just gone", 120000);
    await Promise.all([ride(A), ride(B)]);
    for (const P of [A, B]) await P.game(`(r => { if (r && r.phase === "walk") { r.phase = "wait"; r.t = 0; } return true; })(${S}.ride)`);
    if (!await both(`${S}.ride && ${S}.ride.phase === "ride"`, "sits in the train", 90000)) return;
    await both(`${S}.ride && ${S}.ride.rt > 1`, "off they go", 60000);
    const seat = P => P.game(`({ k: ${S}.ride.train, i: ${S}.ride.seat, trip: ${S}.ride.trip })`), a = await seat(A), b = await seat(B);
    t.check(`one train, two seats side by side (${a.i} + ${b.i})`, a.k === b.k && a.trip === b.trip && a.i !== b.i && a.i >> 1 === b.i >> 1, JSON.stringify([a, b]));
    await A.frames(10); const d = await drawn(A) ?? 99, d2 = await drawn(B) ?? 99;
    t.check(`each is drawn next to the other, going up the hill (${d.toFixed(2)} m, ${d2.toFixed(2)} m)`, d > 0.4 && d < 1 && d2 > 0.4 && d2 < 1);
    const tg = await tag(A); t.check(`her name hangs over her head in the train, not at the gate (${tg.toFixed(2)} m)`, tg < 2.6);
    await A.game(`(${S}.ride.view = 1, ${S}.ride.snap = true)`);
    await B.page.keyboard.down("Space"); const code = `${D}.K.others().some(o => o.f && o.f[3] >= 4068)`;
    if (!friends) {
      const wide = await A.L(`(() => { const c = __lulu3d.ctx.camera; let g = null; __eachGhost((id, p, x) => { if (x.tag && x.obj.visible) g = x; }); if (!g) return 9; const V = c.position.constructor, d = g.tag.getWorldPosition(new V()).distanceTo(c.getWorldPosition(new V())); return g.tag.scale.x / (2 * d * Math.tan(c.fov * Math.PI / 360) * c.aspect); })()`);
      t.check(`her name in the next seat isn't the whole screen (${wide.toFixed(2)} of its width)`, wide < 0.95);
    }
    t.check("her hands up are seen on the other screen", await A.until(code, "hands up", 20000)); await A.frames(12); await t.shot(name + "-train");
    if (friends) { const nt = await A.game(`(() => { const u = ctx.party.members().find(u => u !== ctx.party.uid), tg = ctx.party.remoteCar(u).tag.sp; const V = tg.position.constructor; return { on: tg.visible, d: +tg.getWorldPosition(new V()).distanceTo(ctx.camera.position).toFixed(1) }; })()`); t.check("her name doesn't fill the picture of the one beside her", !nt.on || nt.d > 6, JSON.stringify(nt)); }
    await B.page.keyboard.up("Space");
    // ── her connection goes in the middle ──
    const T = await A.game(`(T => ({ drop: T.tDrop, brake: T.tBrake }))(${D}.coaster.track())`);
    await B.until(`${S}.ride.rt > ${T.drop} - 20`, "on the hill", 90000);          // (time enough left for A's screen to notice, on a slow machine too)
    // (where a train is = the ride's clock: it must keep step with real time, whatever happens to the line. Read both at once: a
    //  slow page may stand still for seconds, that's no jump)
    await B.L(`(() => { const { ctx } = __lulu3d, C = ctx.coneypark.debug, off = () => C.K.now("coaster") - Date.now() / 1000, o0 = off(); window.__jump = { over: 0, n: 0 }; const f = () => { if (!C.coaster.S.ride) return; const o = Math.abs(off() - o0); window.__jump.n++; if (o > window.__jump.over) Object.assign(window.__jump, { over: o, kind: C.K.clockInfo.kind }); requestAnimationFrame(f); }; f(); return true; })()`);
    // the line goes dead, nobody says goodbye: no socket sends, closes or opens any more (a tunnel, a dead router). Page.setOffline
    // leaves an open socket to this machine alone, so it is done by hand.
    await B.L(`(() => { const W = window.WebSocket; window.__ws = [W, W.prototype.send, W.prototype.close]; W.prototype.send = W.prototype.close = function () { }; window.WebSocket = function () { throw new Error("no line"); }; return true; })()`);
    // (a silent friend is dropped after ~8 s of A's GAME; the train runs on the shared, REAL clock: on a machine at 3 frames a second A's
    //  ride was over before those 8 s were. So: the seat empties, and A's ride either still goes or went its whole way)
    await A.L(`(() => { const S = __lulu3d.ctx.coneypark.debug.coaster.S; window.__rt = 0; const f = () => { if (S.ride) window.__rt = Math.max(window.__rt, S.ride.rt || 0); requestAnimationFrame(f); }; f(); return true; })()`);
    const empty = await A.until(`!${D}.K.taken(4000 + ${b.k * 8 + b.i})`, "her seat is empty", 40000), on = await A.game(`({ ride: !!${S}.ride, rt: +(window.__rt).toFixed(1) })`);
    t.check(`A sees her seat empty soon after, and rides on (${JSON.stringify(on)})`, empty && (on.ride || on.rt > T.brake - 3)); await A.frames(3);
    t.check("…and no stranger pops up in it", await A.game(`(() => { const E = ${S}.extras, m = ctx.camera.matrix.clone(), v = ctx.camera.position.clone(), q = ctx.mp.sitSpot(4000 + ${b.k * 8 + b.i}); let near = 9; for (let i = 0; i < E.count; i++) { E.getMatrixAt(i, m); v.setFromMatrixPosition(m); ${S}.group.localToWorld(v); near = Math.min(near, Math.hypot(v.x - q.x, v.y - q.y, v.z - q.z)); } return near > 0.6; })()`));
    const back = await B.until(`!${S}.ride && ctx.foot.phase === "walk"`, "B: the ride ends as it should", 90000), jump = await B.game(`window.__jump`);
    t.check(`her own ride kept its time without the line (${jump.over.toFixed(2)} s off at most) and let her out at the station`, back && jump.n > 20 && jump.over < 0.6, JSON.stringify(jump));
    await A.until(`!${S}.ride`, "A: back too", 90000);
    // the line is back: the game finds the way by itself
    await B.L(`(() => { const [W, send, close] = window.__ws; W.prototype.send = send; W.prototype.close = close; window.WebSocket = W; return true; })()`);
    if (!t.check("online again: they see each other", await sees(A) && await sees(B))) return;
  };
  const rest = async (t, A, B, { drawn, both, name, guests }) => {
    for (const P of [A, B]) await P.L(`__lulu3d.ctx.coney.go({ x: ${P === A ? 55 : 57}, z: 77, h: Math.PI })`); await A.frames(20); await B.frames(20);
    // (a wheel that was on her own clock runs 1.4 times as fast till it's back on everybody's — coneypark/kit.js › tickClock: up to 66 s for one round of 96 s. The
    //  wait was 40 s whatever it had to make up, so every third offset was too much for it: they get what each offset needs, and a second)
    const wheels = () => Promise.all([A, B].map(P => P.game(`${D}.K.clockInfo.off.wheel`))), w0 = await wheels(), per = await A.game(`${D}.K.clockInfo.of.wheel.per`);
    const need = Math.max(...w0.map(x => { const r = ((x % per) + per) % per; return !r ? 0 : r < 4 ? r / 0.6 : (per - r) / 1.4; })) + 1;
    t.check("their clocks for the wheel agree", await (async () => { for (let i = 0; i <= Math.ceil(need * 30 / 20); i++) { const q = await wheels(); if (q.every(x => Math.abs(x) < 0.05)) return true; await A.frames(20); } return false; })(), JSON.stringify({ w0, need: +need.toFixed(1), now: await wheels() }));
    // (they get in TOGETHER: both at the gate, both the moment the wheel has just stopped. Each walking up on their own, a page at 3
    //  frames a second got there after the wheel had moved on, and sat in the next car: 6 m apart, as it should be then)
    const go = 2 + Math.max(...await Promise.all([A, B].map(P => P.L(`import("./js/features/coneypark/wheel.js").then(W => { const D = __lulu3d.ctx.coneypark.debug, g = W.debug.S.group, v = __lulu3d.ctx.foot.person.obj.position.clone().set(0, 0, 2 + 1.7).applyMatrix4(g.matrixWorld), F = __lulu3d.ctx.foot.debug.F;
      window.__gate = () => { F.pos.set(v.x, 0.05, v.z); F.vel.set(0, 0, 0); __lulu3d.ctx.foot.person.obj.position.set(v.x, 0.7, v.z); }; window.__gate(); window.__wstep = W.STEP; return Math.floor(D.K.now("wheel") / W.STEP); })`))));
    await Promise.all([A, B].map(P => P.L(`(() => { const D = __lulu3d.ctx.coneypark.debug; const f = () => { const n = D.K.now("wheel"); if (n < ${go} * window.__wstep) return requestAnimationFrame(f); window.__gate(); D.sit(); }; f(); return true; })()`)));
    if (!await both(`${WS}.ride && ${WS}.ride.phase === "ride" && ${WS}.ride.t > 4`, "in a car of the wheel", 120000)) return;
    const ids = await Promise.all([A, B].map(P => P.game(`${WS}.ride.id`))); const dd = await drawn(A) ?? 99;
    t.check(`one car, across from each other (${ids}: ${dd.toFixed(2)} m)`, ids[0] >> 2 === ids[1] >> 2 && ids[0] !== ids[1] && dd > 0.6 && dd < 2, JSON.stringify(ids));
    await A.game(`(${WS}.ride.view = 1, ${WS}.ride.snap = true, true)`); await A.until(`ctx.foot.obj.position.y > 9`, "up", 60000); await A.frames(4); await t.shot(name + "-wheel");
    for (const P of [A, B]) await P.page.keyboard.press("Backspace"); if (!await both(`!${WS}.ride`, "down again", 200000)) return;
    // ── the same race ──
    for (const P of [A, B]) await P.L(`__lulu3d.ctx.coney.go({ x: ${P === A ? -20 : -18.5}, z: 73.2, h: Math.PI })`); await A.frames(30); await B.frames(30);
    const k0 = await A.game(`ctx.arcade.tickets`);
    // (each walked up alone and has her own clock by then: here half a round and a bit apart. At the counter it's everybody's at once)
    await A.game(`(${D}.K.clockInfo.off.dash = 23, true)`); await B.game(`(${D}.K.clockInfo.off.dash = 160, true)`);
    // (they walk up while a race is on, so both are in the next one: a press either side of the bell is two different races, as it should be)
    await A.L(`Promise.all([import("./js/features/coneypark/kit.js"), import("./js/features/coneypark/rules.js")]).then(([K, R]) => { window.__dash = () => R.round(K.now("dash") - K.clockInfo.off.dash); return true; })`);
    if (!await A.until(`(r => r.phase === "race" && r.left > 12)(window.__dash())`, "a race is on", 200000)) return;
    await Promise.all([A, B].map(P => P.game(`(${D}.skee.start(), true)`)));
    if (!await both(`${H}.game && ${H}.game.lane != null`, "at the counter", 30000)) return;
    const racing = `${H}.game && document.querySelector("#arcBoard").textContent.includes("time")`; if (!await both(racing, "the bell", 200000)) return;
    const L = await Promise.all([A, B].map(P => P.game(`({ lane: ${H}.game.lane, n: ${H}.game.n & 15 })`)));
    t.check(`the same race, two lanes (${L[0].lane} + ${L[1].lane})`, L[0].n === L[1].n && L[0].lane !== L[1].lane, JSON.stringify(L));
    const hold = async p => { await t.page.keyboard.down("Space"); for (let k = 0; k < 60; k++) { await t.frames(1); if (await A.game(`(q => !q || q.T.power >= ${p - 0.02})(${H}.game)`)) break; } await t.page.keyboard.up("Space"); await t.frames(20); };
    await B.L(`(() => { const H = __lulu3d.ctx.coneypark.debug.skee.debug; window.__best = 0; const f = () => { if (H.S && H.with.some(q => q.lane === ${L[0].lane})) window.__best = Math.max(window.__best, H.S[${L[0].lane}]); requestAnimationFrame(f); }; f(); return true; })()`);
    for (let i = 0; i < 4; i++) await hold(0.65);
    const s = await A.game(`${H}.game ? ${H}.game.score : -1`); t.check(`her points are on the other screen (${s})`, s > 0 && await B.until(`window.__best >= ${s}`, "her herring", 15000)); await t.shot(name + "-race");
    // ── one closes the game in the middle ──
    guests.splice(guests.indexOf(B), 1); t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 3).join(" | ").slice(0, 600)); await B.page.close();
    for (let i = 0; i < 5; i++) await hold(0.65);
    t.check("the other one is gone; she plays on and gets her tickets", await A.until(`!${H}.game`, "the race ends", 120000) && await A.game(`ctx.arcade.tickets`) > k0 && await A.until(`!${H}.with.length`, "the lane is free", 30000));
  };
  return {
    name, fast: "real", viewport: { width: 844, height: 390 }, query: Q, save3d: S3,
    save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
    async run(t) {
      relay = await startRelay(PORT); setWallCap(8 * 60000); const guests = [];
      try { await run(t, guests); } catch (e) { t.check(name + " threw", false, String(e && e.stack || e).slice(0, 600)); }
      finally { for (const p of guests) { t.check(`${p.label}: no page errors`, p.errors.filter(e => !/WebSocket|ERR_INTERNET/.test(e)).length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } relay.kill(); W.dropRelayErrors(t); }
    },
  };
}
module.exports = make(false);
module.exports.make = make;
