// 💡 TWO PLAYERS, ONE WALL (features/adspend + server/ads.mjs through the local relay): the relay's switch OFF → her ad is on her own phone; ON → it goes up for
// everybody by itself and a friend's ad is on her wall; the relay gone → nothing breaks, everything stays up. Her page + a second player over HTTP.
const { startRelay } = require("../lib/party3d.js"), tsq = require("../lib/tsq.js"), IPO = require("./ipo.js"), q0 = tsq({});
const PORT = 33500 + (process.pid % 20000), URL = `ws://127.0.0.1:${PORT}`, HTTP = `http://127.0.0.1:${PORT}`;
module.exports = Object.assign({ name: "adspendmp", query: q0.Q + `,adspend,playershops,phone&mpurl=${encodeURIComponent(URL)}` }, q0.save("low"), { async run(t) {
  const g = t.game, q = tsq(t), sleep = ms => new Promise(r => setTimeout(r, ms)), api = async (p, b) => { await sleep(60); const r = await fetch(HTTP + p, b ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) } : {}); return { st: r.status, j: await r.json().catch(() => null) }; };
  process.env.ACCT_FAST = "1"; delete process.env.ADS_ON; let relay = await startRelay(PORT);
  const wall = () => g(`(() => { const D = ctx.adspend.debug, T = D.now(); return [...new Set(D.R.place(D.R.turnsAt(T), D.R.upNow(D.bookings(), T)).flat().filter(x => x && x.startsWith("ad:")))]; })()`), account = async who => { await t.until(`(__lulu3d.ctx.accounts.hello(true), !!__lulu3d.ctx.accounts.on)`, who, 30000); return (await g(`ctx.accounts.setName("${IPO.nm("zz_Ad")}")`) || {}).ok; };
  try {
    t.check("she has a username", await account("her account")); if (!await q.there()) return;
    await g(`(ctx.playershops.debug.S.shops["shop:midwood:t1"] = { town: "midwood", kind: "kugel", name: "T", stock: [], shelf: [], up: {} }, true)`); await t.L(`import("./js/core/save.js").then(m => (m.wallet.add(2000), 1))`);
    await g(`ctx.adspend.debug.N.pull(true)`); t.check("the relay is there, its switch is off: everything stays on her phone", (await g(`ctx.adspend.debug.NV.on`)) === false);
    t.check("her ad goes up all the same", (await g(`ctx.adspend.buy({ tier: "small", code: "kugel-0-1-0-1-0" }).ok`)) && (await wall()).includes("ad:kugel-0-1-0-1-0"));
    // the switch goes on
    relay.kill(); await sleep(400); process.env.ADS_ON = "1"; relay = await startRelay(PORT); await account("her account again");
    await g(`(ctx.adspend.debug.NV.probeAt = -1e9, ctx.adspend.debug.V.syncAt = 0, true)`); await g(`ctx.adspend.debug.N.pull(true)`); await g(`ctx.adspend.debug.sync()`);
    let L = (await api("/ads/now")).j.list; t.check("switched on: hers goes up for everybody, by itself, once", L.length === 1 && L[0].code === "kugel-0-1-0-1-0", JSON.stringify(L)); await g(`ctx.adspend.debug.sync()`); t.check("…and only once", (await api("/ads/now")).j.list.length === 1);
    const B = { pid: IPO.rid(), sec: IPO.rsec() }; await api("/acct/hello", B); await api("/acct/name", Object.assign({ name: IPO.nm("zz_B") }, B)); const r = await api("/ads/put", Object.assign({ tier: "big", code: "sushi-0-2-1-4-1", k: "b1" }, B)); await sleep(50);
    await g(`ctx.adspend.debug.N.pull(true)`); let w = await wall(); t.check("a friend's ad is on her wall, beside hers", r.j && r.j.ok && w.includes("ad:sushi-0-2-1-4-1") && w.includes("ad:kugel-0-1-0-1-0") && (await g(`ctx.adspend.debug.bookings().length`)) === 2, JSON.stringify([r, w]));
    t.check("a friend's ad brings her no coins", Math.abs((await g(`ctx.adspend.margin()`)) - (await g(`ctx.adspend.debug.R.liftOf(ctx.adspend.debug.S.ads)`))) < 1e-9);
    // the relay is gone
    relay.kill(); await sleep(300); await g(`ctx.adspend.debug.N.pull(true)`); w = await wall(); t.check("the relay is down: what was up stays up, nothing throws", w.length === 2 && (await g(`ctx.adspend.debug.NV.on`)) === false && !(await g(`ctx.adspend.debug.V.err || ""`)), JSON.stringify(w));
    t.check("…and she can still buy", (await g(`ctx.adspend.buy({ tier: "small", code: "kugel-1-2-0-5-3" }).ok`)) && (await wall()).includes("ad:kugel-1-2-0-5-3"));
  } finally { try { relay.kill(); } catch (e) { /* */ } delete process.env.ADS_ON; }
} });
