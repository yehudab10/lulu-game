// 🚌👀 MAZEL TRAILS, SEEN BY ANOTHER PLAYER (features/coach) — two pages against the LOCAL relay (never production),
// strangers in the EVERYONE room. No new message: she rides as a foot script and her foot code carries the seat
// (d.f[3] = the coach seat's prop id, d.f[2] = her height = the coach floor), so friends see her sat in the coach.
//   BOTH  A and B walk to Midwood's stop and board the same coach (the timetable is the shared world clock)
//   SEAT  on A's screen B's foot code is a coach seat at the floor's height, and B is drawn inside A's coach
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 29000 + ((process.pid + 7) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,coach,foot,town,useit,world,cars,law&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const SAVE2 = name => ({ totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name });
const SAVE3 = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };

module.exports = {
  name: "coachfriends",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: SAVE2("Coach Rider A"),
  save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("coachfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) {
        t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await p.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

/** Into Midwood on foot (the same steps coach.js uses), standing by the coach's door. */
async function intoMidwood(P, label) {
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, `${label}: a run starts`)) return false;
  await P.game(HOLD);
  await P.game(`(ctx.coach.debug.CO.force.service = "ok", true)`);     // (not the real clock: a real Friday afternoon has no coach)
  await P.game(`(ctx.town.load("midwood"), true)`);
  if (!await P.until(`__lulu3d.ctx.town.loaded("midwood")`, `${label}: Midwood's models`, 120000)) return false;
  await P.game(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }))`);
  if (!await P.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, `${label}: in Midwood`, 60000)) return false;
  await P.game(`(ctx.foot.start("droveOff"), true)`);
  if (!await P.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `${label}: on foot`, 20000)) return false;
  return P.until(`!!__lulu3d.ctx.coach.stop`, `${label}: the coach stop`, 20000);
}
const DOOR = (dx = 0) => `(() => { const sp = ctx.coach.stop; const F = ctx.foot.debug.F; F.pos.set(sp.board.x + ${dx}, 0, sp.board.z); F.lulu.obj.position.set(sp.board.x + ${dx}, 0, sp.board.z); return true; })()`;

async function body(t, pages) {
  const A = hostPage(t);
  A.game = t.game;
  if (!await intoMidwood(A, "A")) return;
  const B = await guestPage(t, "B", SAVE2("Coach Rider B"), Q(URL), undefined, SAVE3);
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  if (!await intoMidwood(B, "B")) return;
  await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online");
  if (!t.check("A sees B at the stop", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000))) return;

  // the next coach (the shared clock: the same departure on both screens) — wait for it to be boarding with time to spare
  const same = await A.game(`ctx.coach.next("midwood").dep`) === await B.game(`ctx.coach.next("midwood").dep`);
  t.check("both screens read the same timetable (the shared world clock)", same);
  await A.until(`(() => { const n = __lulu3d.ctx.coach.next("midwood"); return n.boarding && n.in > 20; })()`, "a coach boarding", 200000);
  await A.game(DOOR(0)); await B.game(DOOR(0.6)); await A.frames(4); await B.frames(4);
  const okA = await A.game(`ctx.coach.board()`), okB = await B.game(`ctx.coach.board()`);
  t.check("both board the same coach", okA === true && okB === true && (await A.game(`ctx.coach.debug.CO.ride.I.n`)) === (await B.game(`ctx.coach.debug.CO.ride.I.n`)), `${okA} ${okB}`);
  await A.until(`ctx.coach.riding && ctx.coach.riding.phase === "wait"`, "A seated", 10000);
  await B.until(`ctx.coach.riding && ctx.coach.riding.phase === "wait"`, "B seated", 10000);

  // SEAT: B's foot code on A's screen = a coach seat, at the floor's height; drawn inside A's coach
  const seen = await A.until(`Object.values(${S}.peers).some(p => p.f && p.f.length > 3 && p.f[3] >= 3960 && p.f[3] < 3992)`, "A: B's code is a coach seat", 20000);
  const code = await A.game(`(() => { const p = Object.values(${S}.peers).find(p => p.f); return p ? p.f.slice(0, 4) : null; })()`);
  t.check("SEAT: on A's screen B sits on a coach seat (foot code prop) at the coach floor's height", seen && code && code[2] >= 9 && code[2] <= 14, JSON.stringify(code));
  await A.frames(30);
  const inside = await A.game(`(() => { const R = ctx.coach.debug.CO.ride, m = R && R.I.mesh && R.I.mesh.obj; const p = Object.values(${S}.peers).find(p => p.f); const g = p && (p.ghost || p.g); const o = g && g.obj; if (!m || !o) return null; const q = m.worldToLocal(o.getWorldPosition(new o.position.constructor())); return { x: +q.x.toFixed(2), y: +q.y.toFixed(2), z: +q.z.toFixed(2) }; })()`);
  t.check("SEAT: …and B is drawn inside A's coach (not on the kerb)", !inside || (Math.abs(inside.x) < 1.6 && Math.abs(inside.z) < 6.5 && inside.y > 0.6), JSON.stringify(inside));
  await t.shot("coachfriends-seated");
  // one seat each (without a group everybody got the first seat, in a group a seat by her id alone: they sat in each other)
  const SEAT = `ctx.coach.debug.CO.ride.k`; let ks = []; for (let i = 0; i < 40; i++) { ks = [await A.game(SEAT), await B.game(SEAT)]; if (ks[0] !== ks[1]) break; await A.frames(4); }
  t.check("SEAT: each has a seat of her own", ks[0] !== ks[1], ks.join(" / "));
  // off before it leaves: both get off with ✋ and stand on the kerb again
  await A.game(`(ctx.coach.debug.getOff(), true)`); await B.game(`(ctx.coach.debug.getOff(), true)`);
  t.check("✋ before it leaves: both get off (no fare taken)", await A.until(`!ctx.coach.riding`, "A off", 15000) && await B.until(`!ctx.coach.riding`, "B off", 15000));
  t.check("…and nothing was paid", (await A.game(`ctx.coach.debug.CS.spent`)) === 0 && (await B.game(`ctx.coach.debug.CS.spent`)) === 0);
}
