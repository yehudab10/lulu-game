// 👯 A JOB FOR TWO, WITH ANOTHER LEADER (ci/bugs-together, 2026-12-25). Two pages on the LOCAL relay: A leads the group, they play a job for two · A leaves, B leads now, A comes back · the SAME job again:
// it starts on both screens (it never did: the new leader counts from 1, and both had "already played number 1") · whoever offered it leaves before it starts → it's off, nobody starts it alone.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends,calm&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), IN = `ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state) && ctx.party.players.length === 2`;
const REG = `(() => { window.__st = 0; return ctx.group.invitable({ id: "test.two", title: "Test", max: 2, start: () => { window.__st++; } }); })()`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = {
  name: "missionsagain", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); let B = null;
    try {
      const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run"); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000);
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`); B = await guestPage(t, "B", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, VP, LOW); const both = [A, B];
      await Promise.all(both.map(P => P.until(IN, "together", 120000))); await Promise.all(both.map(P => P.game(REG)));
      const job = async (P, O, n, what) => { t.check(`${what}: offered`, (await P.game(`ctx.group.offer("test.two")`)) === ""); await O.until(`!!ctx.group.offerNow()`, `${what}: the offer is seen`, 20000); await O.game(`ctx.group.joinOffer()`); const r = await Promise.all(both.map(X => X.until(`window.__st === ${n}`, `${what}: it starts`, 15000))); t.check(`${what}: on both screens, once`, r.every(Boolean)); };
      await job(A, B, 1, "the first time");
      await A.game(`(ctx.group.leave(), 1)`); await B.until(`ctx.party.isHost`, "B leads", 20000); await A.game(`(ctx.party.join("${code}"), 1)`); await Promise.all(both.map(P => P.until(IN, "together again", 60000)));
      await job(A, B, 2, "with the other one leading");
      // a line that blinks is not "she left": the leader's (B) goes for a moment with an offer open; what's with friends "quiet" stays quiet; a ➕ asked for in the group is still asked for
      { const CH = `import("./js/core/save.js").then(m => m.save3d.settings.chatter)`, BL = `(ctx.party._debug.blink(), 1)`; await A.game(`ctx.group.offer("test.two")`); await B.until(`!!ctx.group.offerNow()`, "an offer", 20000);
        await A.game(`(ctx.friends.add("party", ctx.party.players.find(p => !p.me).uid), 1)`); await B.until(`ctx.friends.incoming("party").length === 1`, "B is asked", 20000);
        await Promise.all(both.map(P => P.game(BL))); await Promise.all(both.map(P => P.until(`!ctx.party.connected`, "the line is gone", 5000))); await Promise.all(both.map(P => P.until(`ctx.party.connected`, "the line is back", 20000)));
        t.check("the leader's line blinks: the open offer stays", await A.until(`!!ctx.group.offerNow()`, "still there", 6000) && await B.game(`!!ctx.group.offerNow()`));
        t.check("…and the friend request asked for in the group", await B.game(`ctx.friends.incoming("party").length === 1`) && await A.game(`!!ctx.friends.outgoing("party", ctx.party.players.find(p => !p.me).uid)`));
        const ch = await Promise.all(both.map(P => P.L(CH))); t.check("…and Lulu chatters less with friends", ch.every(c => c === "quiet"), JSON.stringify(ch));
        await B.game(`ctx.group.joinOffer()`); const go = await Promise.all(both.map(P => P.until(`window.__st === 3`, "the job starts", 20000))); t.check("…and the job starts on both screens", go.every(Boolean)); await Promise.all(both.map(P => P.game(`(window.__st = 2, 1)`))); await A.frames(60); }
      // the leader's line is gone for three seconds: the other one leads by now, and the offer goes on (it was gone, and joining did nothing)
      { const lead = await A.game(`ctx.party.isHost`) ? A : B, other = lead === A ? B : A; await other.game(`ctx.group.offer("test.two")`); await other.until(`!!ctx.group.offerNow()`, "an offer of hers", 20000); await sleep(1200);
        await lead.L(`(() => { const N = __lulu3d.ctx.party._debug.N, W = window.WebSocket; window.WebSocket = class { constructor() { setTimeout(() => this.onclose && this.onclose({}), 50); } send() {} close() {} }; N.sock.close(); setTimeout(() => { window.WebSocket = W; }, 3000); return true; })()`);
        await other.until(`ctx.party.isHost`, "she leads", 15000); await lead.until(`ctx.party.connected && !ctx.party.isHost`, "back, not leading", 20000);
        t.check("the leader's line gone, another one leads: the open offer goes on", await lead.until(`!!ctx.group.offerNow()`, "her offer", 8000)); await lead.game(`ctx.group.joinOffer()`);
        const go = await Promise.all(both.map(P => P.until(`window.__st === 3`, "it starts", 20000))); t.check("…and starts for both", go.every(Boolean)); await Promise.all(both.map(P => P.game(`(window.__st = 2, 1)`))); await A.frames(60); }
      await A.game(`ctx.group.offer("test.two")`); await B.until(`!!ctx.group.offerNow()`, "one more offer", 20000); await A.game(`(ctx.group.leave(), 1)`); t.check("whoever offered it leaves: it's off", await B.until(`!ctx.group.offerNow()`, "off", 10000)); await B.frames(60); t.check("…and B wasn't sent off alone", await B.game(`window.__st`) === 2);
    } catch (e) { t.check("missionsagain threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
