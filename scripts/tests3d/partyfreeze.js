// 🧊 A friends' race whose host stands still at the start (roadmap 92, ci/polish-engine): the page builds the road's shaders and says nothing.
//   the netcode alone (no browser): a host frozen for 7 s in a race's first seconds stays the host · one whose frames only starve says she's
//   there · one who is really gone is replaced: at once when her line closed, soon after the start when it didn't · whatever a silent host was
//   told, or knew herself, reaches the next one: no finish is lost · then two real pages: the host's page blocked for 6 s right after GO →
//   nobody else takes over, both finish, both screens show the same results.
const { startRelay, waitOn, guestPage, sleep } = require("../lib/party3d.js");
const partyNet = require("../lib/partynet.js");
const PORT = 21000 + ((process.pid + 7919) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=party,atmos,play&mpurl=${encodeURIComponent(URL)}`;

async function room(run) {
  const net = await partyNet(URL, 3), [X, Y, Z] = net.copies, still = new Set();
  for (const M of net.copies) M.N.evNonce0 = M.N.evNonce;
  for (const M of net.copies) M.onHostEvent((uid, k, a) => { const A = M.N.A; if (k === "fin" && A.id === a[0]) M.setA(Object.assign({}, A, { fin: Object.assign({}, A.fin, { [uid]: a[1] }) })); });
  const iv = setInterval(() => { for (const M of net.copies) if (!still.has(M)) { M.N.mode = 3; M.N.pose = [1000, 175, 2000, 0, 0, 0, 0, 0]; M.tick(); } }, 16);
  // a page standing still: no frames, no timers, its messages wait. (starve: no frames, but timers and messages run)
  const freeze = (M, starve) => { still.add(M); if (starve) return () => still.delete(M); const s = M.N.sock, on = s.onmessage, q = []; s.onmessage = e => q.push(e); M.N.lastSendAt = Infinity; return () => { M.N.lastSendAt = 0; s.onmessage = on; still.delete(M); M.tick(); for (const e of q) on(e); }; };
  try {
    const code = X.newCode(); X.start(code, true); await sleep(300); Y.start(code, false); Z.start(code, false); await sleep(2300);
    const race = ago => X.setA({ k: "race", id: 5, ph: "go", t0: Math.round(X.clock() - ago), seed: 9, ps: X.members(), fin: {} });
    return await run({ X, Y, Z, race, freeze, hosts: () => [X, Y, Z].filter(M => M.N.isHost).length, still, others: () => [Y, Z].filter(M => M.N.isHost).length });
  } finally { clearInterval(iv); for (const M of net.copies) M.stop(true); net.done(); }
}
async function until(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return Date.now() - t0; await sleep(50); } return -1; }

async function netChecks(t) {
  const seen = []; globalThis.__partyNetLog = (n, p) => { if (n === "party:player" && p && p.joined) seen.push(p.p.n); };
  // (each in its own room, side by side: every one of them waits for real seconds)
  await Promise.all([
    room(async ({ X, Y, Z, race, freeze, others }) => {
      race(0); await sleep(600); const thaw = freeze(X); await sleep(7000);
      const kept = others() === 0; thaw(); await sleep(1500);
      t.check("a host frozen for 7 s as the race starts is still the host", kept && X.N.isHost && others() === 0 && X.N.epoch === 1 && Y.N.host === X.N.uid && Z.N.host === X.N.uid, `epoch ${X.N.epoch}, others hosting ${others()}`);
    }),
    room(async ({ X, race, freeze, others }) => {
      race(40000); await sleep(600); const thaw = freeze(X, true); await sleep(6500);
      t.check("mid-race: frames that don't come for 6 s (the chip is busy) aren't silence", others() === 0 && X.N.beats >= 4, `${X.N.beats} heartbeats`); thaw();
    }),
    room(async ({ X, race, freeze, others }) => {
      race(16000); await sleep(600); freeze(X); const ms = await until(() => others() === 1, 14000);
      t.check("a host gone without a word at the start is replaced before anybody can have finished", ms > 3000 && ms < 11000, `${ms} ms, ${(16.6 + ms / 1000).toFixed(1)} s after GO`);
    }),
    room(async ({ X, race, others }) => {
      race(0); await sleep(600); X.stop(true); const ms = await until(() => others() === 1, 6000);
      t.check("a host whose line closed is replaced at once, at the start too", ms >= 0 && ms < 3000, `${ms} ms`);
    }),
    room(async ({ X, Y, Z, race, freeze, others, hosts }) => {
      race(40000); await sleep(600); const thaw = freeze(X); await sleep(300);
      Y.sendEvent("fin", 5, 111); Z.sendEvent("fin", 5, 222);                      // (told to a host who doesn't hear)
      const ms = await until(() => others() === 1, 9000); await sleep(800);
      const nh = Y.N.isHost ? Y : Z;
      t.check("the finishes told to a silent host reach the next one, her own included", ms >= 0 && nh.N.A.fin[Y.N.uid] === 111 && nh.N.A.fin[Z.N.uid] === 222, JSON.stringify(nh.N.A.fin));
      X.sendEvent("fin", 5, 333); thaw(); await sleep(1800);                      // (she wakes up at the flag, still thinking she's the host)
      const all = [X, Y, Z].map(M => JSON.stringify(Object.entries(M.N.A.fin || {}).sort()));
      t.check("the old host's own finish isn't lost when she wakes up replaced: three times on every screen", hosts() === 1 && all.every(a => a === all[0]) && JSON.parse(all[0]).length === 3, all[0] + (all.every(a => a === all[0]) ? "" : " ≠ " + all.slice(1)));
    }),
    room(async ({ X, Y }) => {
      // (very rich, at home, leading a game: more than the relay takes in one update)
      const V = { f: [0, 0, 0], ot: "lk_blouse,mw_skirt,lk_tights,mw_sneakers,lk_coat,mw_bag,3a5", un: "a".repeat(56), in: ["ownHome", "midwood:-178:240", 123, -456, 157, 0], pr: ["in", "🏠", "in her own home"],
        re: Array.from({ length: 10 }, (_, i) => `m-${178 + i},${240 + i},1h3k`), rd: Array.from({ length: 10 }, (_, i) => `-${178 + i},${240 + i}:3a52b1c4d21`), ps: Array.from({ length: 6 }, (_, i) => `${178 + i}:-240|grocery|a3b2c5d1e4f2`), gw: Array.from({ length: 13 }, (_, i) => `p${i},-${1200 + i},145,-${300 + i},157,3`) };
      for (const k in V) X.setX(k, V[k]); X.setA({ k: "roam", id: 5, ph: "go", t0: 1, seed: 3123456789, ps: X.members(), fin: {}, arr: {}, g: { k: "photo", ps: X.members(), spots: Array.from({ length: 6 }, () => ({ x: 1234.5, z: -1234.5, name: "The Kosher Pizza Palace", icon: "🍕" })) } });
      await sleep(1200); const x = (Y.N.players.get(X.N.uid) || {}).x || {};
      t.check("too much for one update: friends still know what she wears, her name, that she walks and where she is", ["f", "ot", "un", "in", "pr"].every(k => JSON.stringify(x[k]) === JSON.stringify(V[k])), Object.keys(x).join() + `, ${X.N.maxLen} long`);
    }),
    room(async ({ X, Y, Z, still }) => {
      const got = []; X.onHostEvent((u, k, a) => { if (k === "say") got.push(a[0]); });
      for (let i = 1; i <= 5; i++) Y.sendEvent("say", i);
      await sleep(700);
      // (Y reloads her page: the same uid from the tab's storage, everything else new. Z plays the new page; the clock has moved on a few seconds)
      Y.stop(false); still.add(Y); Z.stop(false); Z.N.uid = Y.N.uid; Z.N.si = "new1"; Z.N.seq = 0; Z.N.evNonce = Z.N.evNonce0 + 60;
      Z.start(X.N.code, false); await sleep(1500);
      for (let i = 6; i <= 8; i++) Z.sendEvent("say", i);
      await sleep(1200);
      t.check("what a friend tells the host after a reload arrives (once each)", got.join() === "1,2,3,4,5,6,7,8", got.join());
    }),
  ]);
  globalThis.__partyNetLog = null; t.check("whoever joins is told by her name (it said \"A friend joined\")", seen.length > 5 && seen.every(n => n === "Kugel Kid"), JSON.stringify([...new Set(seen)]));
}

module.exports = {
  name: "partyfreeze", query: Q, fast: "real",
  save2d: { totalCoins: 300, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT);
    let B = null;
    try {
      await netChecks(t);
      await t.game(`(ctx.party.hostParty(), true)`);
      if (!t.check("the host's lobby", await waitOn(t.page, `ctx.state === "partyLobby" && ctx.party.connected && ctx.party.isHost`))) return;
      B = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["pink", "red"], selectedSkin: "red", mpName: "Babka Baron" }, `${Q}&party=${await t.game(`ctx.party.code`)}`);
      if (!await B.until(`ctx.state === "partyLobby" && ctx.party.connected && ctx.party.host`, "joins by the link", 180000)) return;
      await waitOn(t.page, `ctx.party.players.length === 2`);
      const me = await t.game(`ctx.party.uid`), pages = [t.page, B.page];
      await t.game(`ctx.party._debug.start("race")`);
      for (const p of pages) if (!t.check("on the grid", await waitOn(p, `ctx.state === "partyGrid" || ctx.state === "playing"`, 60000))) return;
      // the host's page stands still for 6 s on purpose, over GO: no frame, no timer, no message
      await t.game(`(() => { setTimeout(() => { const until = Date.now() + 6000; while (Date.now() < until) { /* frozen */ } }, 0); return true; })()`);
      for (const p of pages) if (!t.check("GO on both screens", await waitOn(p, `ctx.state === "playing" && ctx.party._debug.P.goAt`, 60000))) return;
      const hosts = async () => JSON.stringify([await t.game(`ctx.party.host`), await B.game(`ctx.party.host`), await t.game(`ctx.party._debug.N.epoch`)]);
      t.check("the host who stood still is still the host on both screens", await hosts() === JSON.stringify([me, me, 1]), await hosts());
      for (const [i, p] of [t, B].entries()) await p.game(`(ctx.banter.autopilot = { d: ${[1.75, 5.25][i]}, speed: 30 }, ctx.party._debug.place(${2500 - i * 12}, ${[1.75, 5.25][i]}, 26), true)`);
      for (const p of pages) if (!t.check("the results come up", await waitOn(p, `ctx.state === "partyResults"`, 90000))) return;
      const fin = [await t.game(`JSON.stringify(ctx.party.activity.fin)`), await B.game(`JSON.stringify(ctx.party.activity.fin)`)];
      t.check("both finished, and both screens say the same", fin[0] === fin[1] && Object.keys(JSON.parse(fin[0])).length === 2, fin.join(" / "));
    } finally {
      if (B) { t.check("guest: no page errors", B.errors.length === 0, B.errors.slice(0, 3).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};
