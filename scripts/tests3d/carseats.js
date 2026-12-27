// 💺 A CAR HOLDS AS MANY AS IT LOOKS LIKE (ci/seats; the owner, 2026-12-27: "one of them stole a minivan but it was only able to fit one friend, even
// tho it's a big car"). Four pages on the LOCAL relay, one group, A at the wheel of a STOLEN minivan:
//   three press RIDE in the same moment → all three are in, everyone in a place of her own, the same one on all four screens, and drawn there
//   one gets out → the others don't move; she gets in again → a free place, nobody displaced
//   A walks off → everybody is out, no two on one spot, no two of their cars in one another · a two-seater takes one and says so
//   a friend with yesterday's copy (it knows one seat) → that car has one seat, nobody is thrown out
// The rules by themselves (seats.js › sort) first. SEATS_SHOTS=<dir>: pictures of it all (MEDIUM, big), for looking at.
const path = require("path");
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 27000 + (process.pid % 20000), DIR = process.env.SEATS_SHOTS || "", TIER = process.env.SEATS_TIER || (DIR ? "medium" : "low");
const Q = `&enable=party,foot,town,openworld,clothes,together,streets,cardoors,rides&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = DIR ? { width: 900, height: 520 } : { width: 420, height: 260 }, S3 = { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } };
const save = (n, x) => Object.assign({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }, x);
const J = JSON.stringify;
/** Where everybody in uid's car is drawn on this screen: { uid: [x, y, z] in the car's own frame }. */
const DRAWN = u => `(() => { const me = ctx.party.uid === ${J(u)}, rc = me ? null : ctx.party.remoteCar(${J(u)}), root = me ? ctx.car.tilt : rc && rc.shown && rc.v.tilt, out = {}; if (!root) return out; root.updateWorldMatrix(true, false);
  for (const [k, s] of ctx.openworld.debug.aboard.WHO) { if (!s.host) continue; let o = s.person.obj, on = false, seen = true; for (let a = o; a; a = a.parent) { if (a === root) on = true; if (!a.visible && a !== o) seen = false; } if (!on || !seen) continue; const p = root.worldToLocal(o.getWorldPosition(new o.position.constructor())); out[k] = [p.x, p.y, p.z].map(v => +v.toFixed(2)); } return out; })()`;
const drive = (key, paint) => `(() => { const c = ctx.car.pos, h = ctx.car.h, F = ctx.foot; if (F.active && F.phase !== "walk") return false; F.drive({ vtype: "car", key: ${J(key)}, colors: ${J({ Paint: paint })}, x: F.active ? F.pos.x : c.x, z: F.active ? F.pos.z : c.z, h, how: "hail" }); return true; })()`;
module.exports = {
  name: "carseats", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: S3,
  async run(t) {
    const rules = await t.L(`import("./js/features/openworld/seats.js").then(m => { const S = (n, ...r) => Object.fromEntries(m.sort(r.map(([uid, rs, x]) => ({ uid, rs, ...x })), n)); return {
      n: Object.fromEntries(["van", "town_minivan", "sedan", "cop", "rides_taxi", "airport_taxi", "streets_sports", "truck", "foot_bus", "foot_dozer", "nobody_knows", null].map(k => [k, m.roomIn(k)])),
      keep: S(7, ["c", 5], ["a", 2]), clash: S(7, ["b", 1], ["a", 1], ["c", 2]), full: S(1, ["b", 1], ["a", 1]), silent: S(1, ["a", 1, { stale: true }], ["b", 1]), old: S(7, ["b", 2], ["a", null, { old: true }]), junk: S(4, ["a", 99], ["b", -1]) }; }).catch(() => ({ n: {}, keep: {}, clash: {}, full: {}, silent: {}, old: {}, junk: {} }))`);
    t.check("a minivan holds 7 friends, a car 4, a truck 2, two-seaters (and hers) 1, a steamroller none", J(rules.n) === J({ van: 7, town_minivan: 7, sedan: 4, cop: 4, rides_taxi: 4, airport_taxi: 4, streets_sports: 1, truck: 2, foot_bus: 7, foot_dozer: 0, nobody_knows: 1, null: 1 }), J(rules.n));
    t.check("everybody keeps her place; two in one: the earlier id, the other gets the next free one", J(rules.keep) === J({ a: 2, c: 5 }) && rules.clash.a === 1 && rules.clash.c === 2 && rules.clash.b === 3, J([rules.keep, rules.clash]));
    t.check("no place left = 0; a line gone quiet gives hers up; with yesterday's copy in it there's one seat", rules.full.a === 1 && rules.full.b === 0 && rules.silent.b === 1 && rules.silent.a === 0 && rules.old.a === 1 && rules.old.b === 0 && rules.junk.a === 1 && rules.junk.b === 2, J(rules));
    const relay = await startRelay(PORT); setWallCap(4 * 60000); const pages = [];
    try {
      const A = hostPage(t); A.label = "A"; await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run");
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), link = `${Q}&party=${code}&with=${ua}`;
      for (const [l, n, x] of [["B", "Babka Baron", { luluHair: "#00C853" }], ["C", "Latke Legend", { luluHair: "#2962FF" }], ["D", "Rugelach Rex", { luluHair: "#FFD54F" }]]) pages.push(await guestPage(t, l, save(n, x), link, VP, S3));
      const [B, C, D] = pages, all = [A, B, C, D], G = [B, C, D];
      await Promise.all(G.map(P => P.until(`ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state) && !ctx.party.joining`, "in the group", 180000)));
      const wheel = P => P.until(`(ctx.state === "playing" || (ctx.state === "footRun" && ctx.foot.phase === "walk" && (() => { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: ctx.foot.facing || 0 }); return true; })())) && ctx.state === "playing"`, "at the wheel", 40000);
      await Promise.all(all.map(P => P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 9999, ctx.traffic.config.enabled = false, 1)`))); await Promise.all(all.map(wheel));
      const [ub, uc, ud] = await Promise.all(G.map(P => P.game(`ctx.party.uid`))), U = { A: ua, B: ub, C: uc, D: ud };
      const place = s => Promise.all(all.map((P, i) => P.game(`(ctx.party._debug.place(${s} - ${i * 9}, ${i ? 1.75 : 5.25}, 0), 1)`)));
      await place(1200);
      const riding = () => Promise.all(all.map(P => P.game(`ctx.openworld.riding`)));
      const allIn = async us => { for (let i = 0; i < 80; i++) { const r = await riding(); if (r.every((x, k) => k === 0 ? !x : us.includes([ua, ub, uc, ud][k]) ? x === ua : !x)) return true; await sleep(200); } return false; };
      const seesKind = (P, k) => P.until(`((ctx.party.peer(${J(ua)}).x || {}).v || [])[0] === ${J(k)} && (ctx.party.remoteCar(${J(ua)}) || {}).shown`, `sees A in the ${k}`, 60000);
      /** All four screens: these riders, each in a place of her own, the driver seen too; the same places everywhere. → the places | null */
      const agreed = async us => {
        let last = null;
        for (let i = 0; i < 60; i++) {
          const S = last = await Promise.all(all.map(P => P.game(DRAWN(ua)))), ok = S.every(o => Object.keys(o).length === us.length + 1 && o[ua] && us.every(u => o[u]));
          if (ok && S.every(o => [ua, ...us].every(u => o[u].every((v, k) => Math.abs(v - S[0][u][k]) < 0.05)))) { const L = Object.values(S[0]); if (L.every((a, i) => L.every((b, j) => i === j || Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.3))) return S[0]; }
          await sleep(250);
        }
        console.log("   not agreed:", J(last)); return null;
      };
      const shot = async (P, n) => { if (DIR) { await P.frames(20); await P.page.screenshot({ path: path.join(DIR, `seats-${n}.jpg`), type: "jpeg", quality: 82 }).catch(e => console.log("shot", String(e).slice(0, 80))); } };

      // ── 1 · the stolen minivan ──
      await A.L(`import("./js/models.js").then(m => m.ensureModels(["van", "sedan", "streets_sports"])).then(() => 1)`);
      await A.game(drive("van", "#42A5F5")); await Promise.all(G.map(P => seesKind(P, "van"))); await sleep(600);
      const said = await Promise.all(G.map(P => P.game(`ctx.openworld.ride(${J(ua)})`)));
      t.check("a stolen minivan: three press RIDE in the same moment, nobody is told no", said.every(x => x === ""), J(said));
      t.check("…and all three ride", await allIn([ub, uc, ud]), J(await riding()));
      const P1 = await agreed([ub, uc, ud]); t.check("all four screens draw A at the wheel and three friends in three places, the same ones", !!P1, J(P1));
      if (!P1) return;
      t.check("they sit in the car: over its floor, under its roof, between its doors", Object.values(P1).every(p => p[1] > 0.25 && p[1] < 0.6 && Math.abs(p[0]) < 0.6 && p[2] < 0.7 && p[2] > -1.7), J(P1));
      const clear = P => P.game(`(() => { const me = ctx.party.uid === ${J(ua)}, o = me ? ctx.foot.shellObj : ctx.party.remoteCar(${J(ua)}).v.ride; let n = 0, dark = 0; o.traverse(m => { if (m.isMesh && m.material.name === "GlassTint") { if (m.material.transparent) n++; else dark++; } }); return [n, dark]; })()`);
      const gl = await Promise.all(all.map(clear)); t.check("the black windows are clear on every screen", gl.every(([n, d]) => n > 0 && d === 0), J(gl));
      await shot(A, "minivan-driver"); await shot(D, "minivan-rider");

      // ── 2 · one out, the others stay put, one in again ──
      await C.game(`(ctx.openworld.hopOut({ moving: false }), 1)`); await C.until(`!ctx.openworld.riding && ctx.foot.active && ctx.foot.phase === "walk"`, "C is on her feet", 40000);
      const P2 = await agreed([ub, ud]); t.check("C gets out: the other two stay exactly where they were", !!P2 && [ub, ud].every(u => P2[u].every((v, k) => Math.abs(v - P1[u][k]) < 0.05)), J([P1, P2]));
      await C.game(`(() => { const rc = ctx.party.remoteCar(${J(ua)}), F = ctx.foot.debug.F; F.pos.set(rc.x + Math.cos(rc.h) * 1.9, 0.05, rc.z - Math.sin(rc.h) * 1.9); return 1; })()`);
      const lbl = await (async () => { for (let i = 0; i < 40; i++) { const l = await C.game(`(ctx.foot.debug.interactables() || {}).label || ""`); if (/RIDE WITH/.test(l)) return l; await sleep(150); } return ""; })();
      t.check("beside the stolen minivan, on the driver's side: ✋ RIDE WITH Kugel Kid", /RIDE WITH Kugel Kid/.test(lbl), lbl);
      await C.game(`(ctx.foot.debug.interactables().ent.act(), 1)`); t.check("…and she's in again", await allIn([ub, uc, ud]), J(await riding()));
      const P3 = await agreed([ub, uc, ud]); t.check("…in a free place; nobody had to move", !!P3 && [ub, ud].every(u => P3[u].every((v, k) => Math.abs(v - P1[u][k]) < 0.05)), J([P1, P3]));

      // ── 3 · they drive; the driver walks off: everybody out ──
      await A.game(`(ctx.party._debug.place(1600, 5.25, 12), 1)`);
      t.check("the car goes, and all of them with it", (await Promise.all(G.map(P => P.until(`(rc => rc && rc.shown && Math.abs(ctx.car.s - 1600) < 90 && Math.hypot(rc.x - ctx.car.pos.x, rc.z - ctx.car.pos.z) < 3)(ctx.party.remoteCar(${J(ua)}))`, "along", 60000)))).every(Boolean));
      await A.game(`(ctx.party._debug.place(1650, 5.25, 0), 1)`); await sleep(1500); await A.game(`(ctx.foot.start("parked"), 1)`);
      const outs = await Promise.all(G.map(P => P.until(`!ctx.openworld.riding && ctx.foot.active && ctx.foot.phase === "walk" && !!ctx.foot.parkedCar`, "let out", 60000))); t.check("the driver walks off: all three are on their feet", outs.every(Boolean));
      if (outs.every(Boolean)) {
        const at = await Promise.all(G.map(P => P.game(`(o => ({ f: [ctx.foot.pos.x, ctx.foot.pos.z], c: [ctx.foot.parkedCar.x, ctx.foot.parkedCar.z] }))()`))), a0 = await A.game(`[ctx.foot.parkedCar.x, ctx.foot.parkedCar.z]`), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
        const feet = at.map(o => o.f), cars = [a0, ...at.map(o => o.c)], min = L => Math.min(...L.flatMap((p, i) => L.slice(i + 1).map(q => far(p, q))));
        t.check(`no two on one spot (${min(feet).toFixed(2)} m), no two cars in each other (${min(cars).toFixed(1)} m, the minivan's included)`, min(feet) > 0.35 && min(cars) > 4.6, J(at)); await shot(B, "out");
      }

      // ── 4 · a two-seater ──
      await Promise.all(all.map(wheel)); await place(2000); await A.until(`ctx.foot.active || (ctx.state === "playing")`, "ready", 20000); await A.game(drive("streets_sports", "#E53935")); await Promise.all(G.map(P => seesKind(P, "streets_sports"))); await sleep(600);
      const y = await B.game(`ctx.openworld.ride(${J(ua)})`); await C.until(`(ctx.party.peer(${J(ub)}).x || {}).rd === ${J(ua)}`, "C heard it", 20000); const n = await C.game(`ctx.openworld.ride(${J(ua)})`);
      t.check("a two-seater takes one, and says no to the second", y === "" && /Babka Baron.* called shotgun/.test(n) && !await C.game(`ctx.openworld.riding`), J([y, n]));
      t.check("…and she's seen in it, through clear windows", !!await agreed([ub]) && (await Promise.all(all.map(clear))).every(([n, d]) => n > 0 && d === 0)); await shot(A, "twoseater");

      // ── 5 · an ordinary car, full; then a friend with yesterday's copy of the game ──
      await A.game(drive("sedan", "#66BB6A")); await Promise.all(G.map(P => seesKind(P, "sedan"))); await sleep(400);
      const more = await Promise.all([C, D].map(P => P.game(`ctx.openworld.ride(${J(ua)})`))); t.check("she changes into an ordinary car with B inside: B stays, C and D fit too", more.every(x => x === "") && await allIn([ub, uc, ud]), J([more, await riding()]));
      const P5 = await agreed([ub, uc, ud]); t.check("…four in it, everyone in her own place", !!P5, J(P5)); await shot(A, "sedan-driver"); await shot(C, "sedan-rider");
      const apart = async who => { const L = await Promise.all(who.map(P => P.game(`[ctx.car.pos.x, ctx.car.pos.z]`))); return Math.min(...L.flatMap((p, i) => L.slice(i + 1).map(q => Math.hypot(p[0] - q[0], p[1] - q[1])))); };
      await Promise.all(G.map(P => P.game(`(ctx.openworld.hopOut({ moving: true }), 1)`))); await allIn([]); const d1 = await apart(G);
      t.check(`three hop out while it rolls: each in her own car, one behind the other (${d1.toFixed(1)} m)`, d1 > 3, String(d1)); t.check("…and the black windows are black again", (await A.until(`(() => { let k = 0; ctx.foot.shellObj.traverse(m => { if (m.isMesh && m.material.name === "GlassTint" && m.material.transparent) k++; }); return !k; })()`, "black", 15000))); await sleep(600);
      await A.game(`(window.__g2 = setInterval(() => ctx.party.setX("g2", 1), 10), ctx.party.setX("g2", 1), 1)`); await Promise.all([B, C].map(P => P.until(`ctx.party.peer(${J(ua)}).x.g2 === 1`, "an older copy", 20000)));
      const o1 = await B.game(`ctx.openworld.ride(${J(ua)})`); await C.until(`(ctx.party.peer(${J(ub)}).x || {}).rd === ${J(ua)}`, "C heard it", 20000); const o2 = await C.game(`ctx.openworld.ride(${J(ua)})`);
      t.check("a driver with yesterday's copy, which knows one seat: one gets in, the next is told", o1 === "" && /shotgun/.test(o2), J([o1, o2]));
      // ── 6 · the driver is gone (she left the group) with three of them in the car ──
      await A.game(`(clearInterval(window.__g2), ctx.party.setX("g2", 2), 1)`); await C.until(`ctx.party.peer(${J(ua)}).x.g2 === 2`, "today's copy", 20000);
      await Promise.all([C, D].map(P => P.game(`ctx.openworld.ride(${J(ua)})`))); const again = await allIn([ub, uc, ud]); await A.game(`(ctx.party.leave(), 1)`);
      const free = (await Promise.all(G.map(P => P.until(`!ctx.openworld.riding && ["playing", "footRun"].includes(ctx.state)`, "let out", 60000)))).every(Boolean), d2 = await apart(G);
      t.check(`the driver leaves the group: everybody is in a car of her own, none in another (${d2.toFixed(1)} m)`, again && free && d2 > 3, J([again, free, d2]));
    } catch (e) { t.check("seats threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const P of pages) { t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
