// 🏗️👭 One Coney Island for everybody (features/works/net.js, server/ideas.mjs), two real pages on the LOCAL relay (never production):
// what one player builds is on the other's screen — the same scaffold, the same ride, whose it is; two want one lot in the same
// second (the one who loses keeps her coins and gets the next lot); they ride it side by side, the stranger pays a fare nobody
// receives; she says yes to it, once. Then the relay goes down, and comes back having forgotten everything: her ride stands on.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), W = require("../lib/qawatch.js"), PORT = 28700 + (process.pid % 20000);
const D = `__lulu3d.ctx.works.debug`, LOT = `"coney:extra"`, S = `${D}.plot.S`, S2 = `${D}.plots["coney:extra2"].debug.S`;
const Q = `&enable=works,coney,town,atmos,world,day,foot,useit,interiors,decor,clothes,houseitems,bigidea,multiplayer,together,openworld,accounts&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const MINE = { move: "spin", theme: "herring", size: 0, speed: 1, safety: 2, seed: 77 }, HERS = { move: "wheel", theme: "kugel", size: 1, speed: 0, safety: 2, seed: 9 };
const run = async (t, guests, relays) => {
  const A = hostPage(t), B = await guestPage(t, "B", { totalCoins: 9000, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, { width: 390, height: 844 }, S3); A.label = "A"; guests.push(B); const both = f => Promise.all([f(A, 0), f(B, 1)]);
  const coins = P => P.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), sync = P => P.L(`${D}.sync(true)`), start = (P, lot, r) => P.L(`${D}.H.start(${lot}, ${D}.R.clean(${JSON.stringify(r)}))`), names = ["Zqa" + (process.pid % 9999), "Zqb" + (process.pid % 9999)];
  if (!(await both(async (P, i) => {
    if (!await P.until(`window.__lulu3d && ["title", "playing"].includes(__lulu3d.state)`, "boots", 120000)) return false;
    await P.game(`ctx.accounts.hello(true)`); const nm = await P.game(`ctx.accounts.setName("${names[i]}")`); if (!nm.ok) t.check(P.label + ": a username", false, JSON.stringify(nm));
    await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`["playing", "footRun"].includes(__lulu3d.state) && __lulu3d.ctx.mp.connected`, "online", 120000)) return false;
    await P.game(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.coney.debug.C.force.shut = false, true)`); await P.L(`__lulu3d.ctx.coney.go({ x: ${-95 + i * 2}, z: 84, h: Math.PI })`);
    return P.until(`__lulu3d.ctx.foot.phase === "walk" && (__lulu3d.ctx.coney.attraction("works") || {}).ready && ${D}.N.loaded`, "in Coney Island, the list is in", 120000);
  })).every(Boolean)) return;
  t.check("one lot stands open, empty, on both screens", (await both(P => P.game(`ctx.works.lots("coney").map(l => l.id + l.free).join()`))).every(x => x === "coney:extratrue"), await both(P => P.game(`JSON.stringify(ctx.works.lots("coney"))`)));
  // ── two people, one lot, the same second ──
  const c0 = await both(coins), got = await both((P, i) => start(P, LOT, i ? HERS : MINE)), k = got.indexOf(""), [X, Y, xr, yr] = k ? [B, A, HERS, MINE] : [A, B, MINE, HERS], c1 = await both(coins);
  t.check("both sign in the same second: one gets it, the other keeps every coin", got.filter(x => x === "").length === 1 && got.includes("taken") && c1[1 - k] === c0[1 - k] && c1[k] < c0[k], [got, c0, c1]);
  await sync(Y); if (!await X.until(`${S}.mode === "site"`, "the hoarding is up", 30000) || !await Y.until(`${S}.mode === "site"`, "the hoarding is on the other screen", 30000)) return;
  const see = P => P.game(`JSON.stringify([Object.values(${S}.row.r).join(), ctx.works.at("coney:extra").by, ${S}.row.name])`), sx = JSON.parse(await see(X)), sy = JSON.parse(await see(Y)), pc = await both(P => P.game(`${D}.pct(${S}.row)`));
  t.check(`the same ride, as far along on both (${pc.map(x => x.toFixed(3))}), with her name on it`, sx[0] === sy[0] && sx[2] === sy[2] && sy[1] === names[k] && Math.abs(pc[0] - pc[1]) < 0.02, [sx, sy]);
  t.check("Mr. Fink has found another lot: the other one builds there", await Y.until(`${S2}.mode === "empty"`, "the second lot opens", 20000) && (await start(Y, `"coney:extra2"`, yr)) === ""); await sync(X); t.check("…and it's on the first one's screen too", await X.until(`${S2}.mode === "site" && ${S2}.row.r.move === "${yr.move}"`, "hers", 30000)); await A.frames(20); await t.shot("workspals-site");
  // ── overtime, the ribbon ──
  t.check("overtime", (await X.L(`${D}.H.rush(${LOT})`)) === ""); await X.until(`${S}.mode === "ready"`, "finished", 60000); await A.frames(60); await X.L(`(${D}.H.open(${LOT}), ${D}.look(), ${D}.plug(${LOT}), true)`); await A.frames(30); await sync(Y);
  if (!(await both(P => P.until(`${S}.mode === "open"`, "open", 30000))).every(Boolean)) return;
  // ── the same ride, side by side ──
  const cy = await coins(Y), cx = await coins(X); await both((P, i) => P.game(`(() => { const p = ctx.coney.plot("extra"), F = ctx.foot.debug.F, w = ctx.coney.toWorld(p.x - 7.4 + ${i}, p.z + 17); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`)); await A.frames(40);
  await both(P => P.game(`(${D}.act.ride(), true)`)); if (!(await both(P => P.until(`${S}.riding && ${S}.riding.phase === "sit" && ${S}.riding.out`, "aboard", 150000))).every(Boolean)) return;
  const q = await both(P => P.game(`({ seat: ${S}.riding.seat, n: ${S}.riding.A.n, u: ${S}.riding.A.u })`)); t.check("one trip, two seats", q[0].seat !== q[1].seat && q[0].n === q[1].n && Math.abs(q[0].u - q[1].u) < 2, q);
  await A.frames(12); await both(P => P.L(`import("./js/features/multiplayer/ghosts.js").then(m => { window.__eachGhost = m.eachGhost; return true; })`)); const near = await both(P => P.game(`(() => { let o = null; window.__eachGhost((id, p, g) => { if (g.person) o = g.person.obj; }); const f = ${D}.plot.K.others().find(o => o.f && o.f[0] === 11); if (!o || !f) return 99; const s = ctx.mp.sitSpot(f.f[3]), v = o.getWorldPosition(new o.position.constructor()); return Math.hypot(v.x - s.x, v.y - s.y, v.z - s.z); })()`)); t.check(`each is drawn in her seat on the other's screen (${near.map(d => d.toFixed(2))} m off)`, near.every(d => d < 1), near); await t.shot("workspals-ride");
  t.check("the stranger paid a fare; the builder's coins didn't move", await coins(Y) < cy && await coins(X) === cx, [cy, await coins(Y), cx, await coins(X)]); await both(P => P.until(`!${S}.riding && __lulu3d.ctx.foot.phase === "walk"`, "back on their feet", 150000));
  // ── what the other one says to it ──
  t.check("she says yes to it; it counts once", await Y.L(`${D}.H.answer(${LOT}, true)`) && !await Y.L(`${D}.H.answer(${LOT}, true)`) && await Y.game(`${D}.H.word("coney:extra").said && ctx.works.at("coney:extra").yes === 1`)); await sync(X); t.check("the builder hears of it", await X.game(`ctx.works.at("coney:extra").yes`) === 1); t.check("she can't tear down what isn't hers", await Y.game(`(${D}.H.down("coney:extra"), ctx.works.at("coney:extra").name)`) === sy[2]);
  // ── the argument about it is one argument: her run has the row's id, a beat is asked for at the relay, what the other one said is in it ──
  const RUN = `__lulu3d.ctx.bigidea.debug.S.runs.find(r => r.site === "coney:extra")`, up = P => P.game(`(r => r && ctx.bigidea.ideas.replay(r).up)([...${D}.N.rows.values()].find(r => r.i[2] === "coney:extra"))`), go = P => P.game(`(r => { r.t = 0; r.last = 0; return r.b; })(${RUN})`);
  t.check("a ride from Mr. Fink's plans is argued about like any idea, under the row's own id", await X.game(`(r => !!r && r.row === 1 && ${D}.N.rows.has(r.id) && r.paid > 0)(${RUN})`)); await fetch(`http://127.0.0.1:${PORT}/ideas/_clock`, { method: "POST", body: JSON.stringify({ offset: 3 * 3600000 }) }); const b0 = await go(X); if (!await X.until(`${RUN}.b === ${b0 + 1}`, "a beat", 30000)) return; await sync(Y);
  t.check("the same argument on both screens, her yes in it", Math.abs(await X.game(`${RUN}.up`) - await up(Y)) < 0.01 && await X.game(`${RUN}.c[0].join()`) === `${b0 + 1},1,0` && await X.game(`ctx.bigidea.debug.S.news.some(n => /1 person on the boardwalk signed for it/.test(n.text))`), [await X.game(`JSON.stringify(${RUN})`), await up(Y)]);
  await go(X); await X.frames(60); t.check("the next one takes two real hours, whatever her phone says", await X.game(`${RUN}.b`) === b0 + 1); await fetch(`http://127.0.0.1:${PORT}/ideas/_clock`, { method: "POST", body: JSON.stringify({ offset: 6 * 3600000 }) }); await go(X); await X.until(`${RUN}.b === ${b0 + 2}`, "the second beat", 40000); await sync(Y); t.check("…and then it's the same again", Math.abs(await X.game(`${RUN}.up`) - await up(Y)) < 0.01);
  // ── the relay goes down; it comes back and knows nothing ──
  relays.pop().kill(); await new Promise(f => setTimeout(f, 400)); await sync(X); t.check("the relay is down: her ride stands, hers to use", await X.game(`${S}.mode === "open" && ctx.works.at("coney:extra").mine && ctx.works.state("coney:extra").stage === "open"`));
  relays.push(await startRelay(PORT)); await X.game(`ctx.accounts.hello(true)`); await X.game(`ctx.accounts.setName("${names[k]}")`); await X.L(`(${D}.N.helloAt = -1e9, true)`); await sync(X); await sync(X);
  t.check("it comes back with an empty book: hers goes in again, open as it stood, not a coin asked", await X.until(`${D}.N.rows.size === 1 && [...${D}.N.rows.values()][0].mine && ${S}.mode === "open"`, "in the book again", 30000) && await coins(X) === cx, await X.game(`JSON.stringify([...${D}.N.rows.values()])`));
  const e = await both(P => P.game(`ctx.coney.debug.C.err || ""`)); t.check("nothing threw", !e[0] && !e[1], e);
};
module.exports = {
  name: "workspals", viewport: { width: 844, height: 390 }, query: Q, save3d: S3, save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    process.env.IDEAS = "1"; process.env.ACCT_FAST = "1"; setWallCap(6 * 60000); const guests = [], relays = [await startRelay(PORT)];
    try { await run(t, guests, relays); } catch (e) { t.check("workspals threw", false, String(e && e.stack || e).slice(0, 700)); }
    finally { delete process.env.IDEAS; delete process.env.ACCT_FAST; for (const p of guests) { t.check("B: no page errors", p.errors.filter(e => !/WebSocket|ERR_/.test(e)).length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } relays.forEach(r => r.kill()); W.dropRelayErrors(t); }
  },
};
