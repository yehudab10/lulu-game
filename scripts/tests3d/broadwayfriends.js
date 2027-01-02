// 👯 TWO PLAYERS AT THE SCHMALTZ (ci/midtown): two pages against the LOCAL relay (never production). A plays the lead at the REAL curtain, from start to finish;
// B sits in the house and must see HER where the actor was, in the costume, in his steps; B goes out and comes back in the middle and still does; when it's over
// the actor is an actor again. Then the hook, the bus's private show (nobody else sees it), the finale's line, and two friends on one chair.
// BWF_SHOTS=1 = B's pictures to BW_OUT.
const path = require("path"), { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 29000 + ((process.pid + 41) % 20000), URL = `ws://127.0.0.1:${PORT}`, SHOTS = !!process.env.BWF_SHOTS, OUT = process.env.BW_OUT || ".";
const Q = `&enable=multiplayer,together,town,foot,interiors,broadway,lulu,alive,houseitems&mpurl=${encodeURIComponent(URL)}`;
const SAVE2 = name => ({ totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: SHOTS ? "medium" : "low" }, f: { meta: { tutorialDone: true }, broadway: { hint: 1 } } };
module.exports = { name: "broadwayfriends", viewport: { width: 640, height: 360 }, fast: "real", query: Q, save2d: SAVE2("Stage Pal A"), save3d: SAVE3,
  async run(t) { const relay = await startRelay(PORT); setWallCap(14 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("broadwayfriends threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, !p.errors.length, p.errors.slice(0, 3).join(" | ").slice(0, 600)); try { await p.page.close(); } catch (e) { } } relay.kill(); } } };
const D = "ctx.broadway.debug", RT = `${D}.Room.R.rt`, B_ = `${D}.B`;
async function body(t, pages) {
  const A = hostPage(t), B = await guestPage(t, "B", SAVE2("Stage Pal B"), Q, { width: 844, height: 390 }, SAVE3); pages.push(B);
  await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  const both = js => Promise.all([A, B].map(P => P.game(js))), snap = async n => { if (SHOTS) await B.page.screenshot({ type: "jpeg", quality: 80, path: path.join(OUT, `bwf-${n}.jpg`) }); };
  for (const P of [A, B]) { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return; await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); if (!await P.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return; }
  for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.mp._debug.connected && __lulu3d.ctx.worldClock.synced && __lulu3d.ctx.mp.worldSky.on()`, "online, one clock", 60000)) return;
  // the same pretended hour for both: a minute before the next curtain
  const jump = async s => { const off = await A.game(`(() => { const C = ${D}.C, n = C.next(C.nowS(), s => ${D}.score(s).len); return C.force.off + n.inS - ${s}; })()`); const w = await both(`(${D}.C.force.off = ${off}, [${D}.C.nowS(), ${D}.Room.state().t, ctx.mp.worldSky.on(), ctx.worldClock.now()])`); if (process.env.BWF_LOG) console.log("   jump", s, off, JSON.stringify(w)); }; for (const P of [A, B]) { await P.L(`import("./js/features/broadway/shows/index.js").then(m => (m.loadSongs(), true))`); await P.until(`!!__lulu3d.${D}.score("kvetch") && !!__lulu3d.${D}.score("kugel")`, "the scores", 30000); } await jump(24);
  await both(`ctx.broadway.enter()`); for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.state === "interior" && ${`__lulu3d.${B_}`} && __lulu3d.${B_}.st`, "inside", 90000)) return;
  const st = await both(`(() => { const o = ${D}.Room.state(); return { n: o.P.n, show: o.P.show, t: o.t }; })()`); t.check("the same show, the same second", st[0].n === st[1].n && st[0].show === st[1].show && Math.abs(st[0].t - st[1].t) < 1, JSON.stringify(st));
  await jump(24);
  // B takes a seat in front; A goes on as the lead, for real
  const sit = `(ctx.broadway.ticket("front"), (() => { const rt = ${RT}, s = ${B_}.seat; rt.lulu.obj.position.set(s.aisle.x, 0, s.aisle.z); ${D}.Room.sit(rt); return true; })())`; await B.game(sit); if (!await B.until(`__lulu3d.${B_}.seated`, "B sits", 30000)) return;
  await A.L(`import("./js/features/broadway/play.js").then(P => { P.auto.on = true; const D = __lulu3d.ctx.broadway.debug, c = D.Stage.car(); c.r = 5; window.__r = undefined; D.Stage.goOn(D.Room.R.rt, { show: D.Room.state().P.show, rung: 5, quiet: true, real: true }).then(r => window.__r = r); return true; })`);
  if (!await A.until(`__lulu3d.${B_}.role`, "A's costume is on", 60000)) return;
  // what each screen says about her now: a = her own, b = the friend's copy of her + the actor
  const look = async () => { const a = await A.game(`(() => { const r = ${B_}.role, o = ${RT}.lulu.obj; return r && { who: r.who, x: o.position.x, z: o.position.z, in: r.in, t: ${B_}.st.t, mood: +r.play.mood.toFixed(2) }; })()`), b = await B.L(`import("./js/features/broadway/friends.js").then(F => { const u = [...F.debug.UP][0], B = __lulu3d.${B_}; if (!u) return null; const o = u[0].obj; let n = 0; o.traverse(q => { if (q.userData.costume) n++; }); return { who: u[1].who, x: o.position.x, y: o.position.y, z: o.position.z, n, npc: u[1].who && B.st.A[u[1].who].p.obj.visible, t: B.st.t }; })`); return { a, b }; };
  const ok = s => s.a && s.b && s.a.who === s.b.who && s.b.n > 0 && !s.b.npc && (!s.a.in || (Math.hypot(s.a.x - s.b.x, s.a.z - s.b.z) < 1.2 && s.b.y > -1));
  if (!await A.until(`ctx.broadway.now().on`.replace("ctx", "__lulu3d.ctx"), "the curtain", 120000)) return; const seen = []; let shots = 0;
  for (const at of [12, 45, 80]) { if (!await A.until(`__lulu3d.${B_}.st.t > ${at}`, "the show goes on", 200000)) return; await B.frames(3); const s = await look(); seen.push(s); t.check(`second ${at}: B sees her in the part, dressed, where she is; the actor is in the wings`, ok(s), JSON.stringify(s)); await snap("lead-" + shots++); }
  // B leaves and comes back: nothing was "announced", so she must still be there
  await B.game(`(${RT}.leave(), true)`); await B.until(`__lulu3d.ctx.state !== "interior"`, "B is out", 30000); await B.frames(20); await B.game(`ctx.broadway.enter()`); if (!await B.until(`__lulu3d.ctx.state === "interior" && __lulu3d.${B_} && __lulu3d.${B_}.st`, "B is back", 90000)) return; await B.game(sit); await B.until(`__lulu3d.${B_}.seated`, "B sits again", 30000); await B.frames(20);
  { const s = await look(); t.check("B walked in at half-time: still her", ok(s), JSON.stringify(s)); await snap("late"); }
  if (!await A.until(`window.__r !== undefined`, "to the bows", 400000)) return;
  const r = await A.game(`({ r: window.__r, role: !!${B_}.role, bar: document.getElementById("bwPlay").classList.contains("on"), t: ${D}.Room.state().t, err: ${D}.err(), y: ${RT}.lulu.obj.position.z, vis: ${RT}.lulu.obj.visible, pose: ${RT}.luluPose })`); t.check("the whole real show, curtain to curtain: a triumph, paid, fame, everything off again", r.r && r.r.q === "great" && r.r.pay > 0 && !r.role && !r.bar && !r.err && r.vis && r.y < -8, JSON.stringify(r));
  await B.frames(40); const after = await B.L(`import("./js/features/broadway/friends.js").then(F => { let n = 0; __lulu3d.${RT}.set.scene.traverse(q => { if (q.userData.costume) n++; }); return { up: F.debug.UP.size, n }; })`); t.check("…and on B's screen she's herself again, the actor back", after.up === 0 && after.n === 0, JSON.stringify(after)); await snap("after");
  // the bus's private show: she isn't seen wandering about on the others' stage
  await jump(26); await A.game(`(window.__r = undefined, ${D}.Stage.goOn(${RT}, { show: "kvetch", rung: 3, quiet: true }).then(r => window.__r = r), true)`); await A.until(`__lulu3d.${B_}.role && __lulu3d.${B_}.role.x != null`, "the bus is in", 60000); await A.frames(30); await B.frames(10);
  const pv = await B.L(`import("./js/features/broadway/friends.js").then(F => [...F.debug.UP].map(([p, u]) => ({ who: u.who || null, y: p.obj.position.y })))`); t.check("a show for a bus is nobody else's: she's not on B's stage", pv.length === 1 && !pv[0].who && pv[0].y < -30, JSON.stringify(pv));
  // the hook, there: over quickly
  await A.game(`(${B_}.role.play.hooked = true, true)`); await A.until(`window.__r !== undefined`, "the hook", 60000); await B.frames(30);
  // (two pages and a relay on one machine: her last place may still be on its way)
  await B.until(`(q => q.length === 1 && q[0].z < -8)(__lulu3d.ctx.together.mates())`, "her place reaches B", 8000); t.check("back from it she stands in the lobby on B's screen too", await B.game(`ctx.together.mates().length === 1 && ctx.together.mates()[0].z < -8`), JSON.stringify(await B.game(`ctx.together.mates()`)));
  // two friends, one chair
  await both(`(ctx.broadway.ticket("front"), true)`); await A.game(`(() => { const s = ${B_}.seat; s.x = 1; return true; })()`); const seat = await B.game(`(() => { const s = ${B_}.seat; return { x: s.x, z: s.z, r: s.r, kind: s.kind, aisle: s.aisle }; })()`); await A.game(`(Object.assign(${B_}.seat, ${JSON.stringify(seat)}), ${B_}.seated || (${RT}.lulu.obj.position.set(${seat.aisle.x}, 0, ${seat.aisle.z}), ${D}.Room.sit(${RT})), true)`); await B.game(`(${B_}.seated ? (${RT}.lulu.obj.position.x = ${seat.x}, ${B_}.seat.x = ${seat.x}, ${B_}.seat.z = ${seat.z}) : (${RT}.lulu.obj.position.set(${seat.aisle.x}, 0, ${seat.aisle.z}), ${D}.Room.sit(${RT})), true)`);
  await A.until(`__lulu3d.${B_}.seated`, "A sits", 30000); await A.frames(150); await B.frames(150); const ss = await both(`(({ x, z }) => ({ x, z }))(${RT}.lulu.obj.position)`); t.check("two on one won ticket: side by side, not in one lap", Math.hypot(ss[0].x - ss[1].x, ss[0].z - ss[1].z) > 0.45 && Math.abs(ss[0].x - ss[1].x) < 2.5, JSON.stringify({ ss, seat })); await snap("seats");
  t.check("nothing threw", !(await A.game(`${D}.err()`)) && !(await B.game(`${D}.err()`)), JSON.stringify(await both(`${D}.err()`)));
}
