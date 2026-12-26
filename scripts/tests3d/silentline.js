// 📶 A LINE THAT DIED WITHOUT A WORD (core/line.js; ci/polish-engine): a phone leaves its Wi-Fi and the connection stays "open", deaf and
// dumb. Two pages in a group against the LOCAL relay; the guest's socket is made deaf by hand (nothing in, nothing out, never closed).
//   • the phone says its network changed → a new line within seconds, the friend moves again
//   • nobody says anything → the silence itself gives it away (a group: within ~15 s; it used to be the browser's own timeout, minutes)
//   • in the middle of a ride in the friend's car: she ends up riding or on her feet, in control, never frozen
//   • the shared world (features/multiplayer) the same; and standing around quietly doesn't make it ask over and over
const { startRelay, guestPage, hostPage, setWallCap, waitOn } = require("../lib/party3d.js");
let relay = null;
const PORT = 21000 + (process.pid % 20000), Q0 = `&enable=multiplayer,party,openworld,foot,together&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = { name: "silentline", fast: "real", viewport: { width: 640, height: 360 }, query: Q0,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT); setWallCap(5 * 60000); const guests = [];
    try { await body(t, guests); } catch (e) { t.check("silentline threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const g of guests) { t.check(`${g.label}: no page errors`, !g.errors.length, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { /* closed */ } } relay.kill(); }
  } };
async function body(t, guests) {
  const g = t.game, H = hostPage(t), sleep = ms => new Promise(r => setTimeout(r, ms));
  await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await H.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: a group in the open world", 120000)) return;
  const code = await g(`ctx.party.code`), HU = JSON.stringify(await g(`ctx.party.uid`));
  const A = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}`, { width: 640, height: 360 }); guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing" && !ctx.party.joining`, "guest joins", 240000)) return;
  for (const P of [H, A]) await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
  const LINE = P => P.L(`Promise.all([import("./js/features/party/net.js"), import("./js/features/multiplayer/net.js")]).then(([a, b]) => ({ party: a.lineInfo(), world: b.lineInfo() }))`);
  const DEAF = s => `(() => { const s = ${s}; window.__deaf = s; s.onmessage = null; s.send = () => {}; return true; })()`;
  // (s of real time until the guest has a new, live socket and hears the host again; -1 = not within `max`)
  const back = async (sock, live, max) => { const t0 = Date.now(); while (Date.now() - t0 < max * 1000) { if (await A.game(`${sock} && ${sock} !== window.__deaf && ${live}`)) return (Date.now() - t0) / 1000; await sleep(200); } return -1; };
  const N = `ctx.party._debug.N`, HEARS = `${N}.connected && (() => { const p = ${N}.players.get(${HU}); return !!p && !p.left && performance.now() - p.lastRecv < 1500; })()`;
  if (!await A.until(HEARS, "the guest hears the host", 30000)) return;
  // 1. the phone changed networks
  await A.game(DEAF(`${N}.sock`)); await A.game(`(window.dispatchEvent(new Event("online")), true)`);
  let s = await back(`${N}.sock`, HEARS, 20); t.check("the network changed under a silent line: a new one within 10 s, and she hears her friend", s >= 0 && s <= 10, `${s} s`);
  // 2. nobody said anything, and she's in her friend's car
  let rides = false;          // (asked again while the other page catches up, as a player taps again)
  for (let i = 0; i < 10 && !rides; i++) { await A.game(`(ctx.openworld.riding === ${HU} ? "" : ctx.openworld.ride(${HU}), true)`); rides = await waitOn(A.page, `ctx.openworld.riding === ${HU}`, 3000); }
  if (!t.check("she rides in her friend's car", rides)) return;
  await A.game(DEAF(`${N}.sock`));
  s = await back(`${N}.sock`, HEARS, 40); t.check("a silent line nobody mentioned: found out within 20 s", s >= 0 && s <= 20, `${s} s`);
  await A.frames(60);
  const st = await A.game(`({ state: ctx.state, riding: ctx.openworld.riding, foot: ctx.foot && ctx.foot.phase, shown: !!(ctx.party.remoteCar(${HU}) || {}).shown })`);
  t.check("…in the middle of that ride: still in the car (and there is one), or out of it and in control", st.riding != null ? st.shown : ["playing", "footRun"].includes(st.state), JSON.stringify(st));
  const x0 = await A.game(`[ctx.car.pos.x, ctx.car.pos.z]`); await g(`(() => { ctx.car.vF = 14; ctx.car.vx = Math.sin(ctx.car.h) * 14; ctx.car.vz = Math.cos(ctx.car.h) * 14; return true; })()`); await A.frames(60);
  if (st.riding != null) t.check("…and the car takes her along again", await A.until(`Math.hypot(ctx.camera.position.x - ${x0[0]}, ctx.camera.position.z - ${x0[1]}) > 4 || Math.hypot(ctx.car.pos.x - ${x0[0]}, ctx.car.pos.z - ${x0[1]}) > 4`, "the ride moves on", 15000));
  // 3. the shared world's own line
  const M = `ctx.mp._debug`;
  if (await A.game(`(ctx.mp.connect && !ctx.mp.connected && ctx.mp.connect(), true)`) && await A.until(`ctx.mp.connected`, "the guest is in the shared world too", 40000)) {
    await A.game(DEAF(`${M}.sock`)); await A.game(`(window.dispatchEvent(new Event("online")), true)`);
    s = await back(`${M}.sock`, `ctx.mp.connected`, 20); t.check("the shared world: a new line within 10 s as well", s >= 0 && s <= 10, `${s} s`);
    // a phone in another language writes "1.800": then the next sum in the row could not be read any more (four tips of 900 ended at 1.800)
    // a sign in a room holds its own words ("(the oven, not the pizza)" was half again as wide as its board)
    const wide = await t.L(`import("./js/features/interiors/fx.js").then(F => { const c = document.createElement("canvas"); c.width = 256; c.height = 183; const g = c.getContext("2d"), f0 = g.fillText; let w = 0; g.fillText = function (s) { w = Math.max(w, g.measureText(s).width); return f0.apply(g, arguments); }; F.drawLines(g, "DOUGH\\n(the oven, not the pizza)", 128, 90, 34, "#000"); return Math.round(w); })`);
    t.check("a room's sign: no line wider than the sign", wide > 100 && wide <= 256, String(wide));
    const sums = await t.L(`import("./js/hud.js").then(async H => { const o = Number.prototype.toLocaleString, out = []; Number.prototype.toLocaleString = function (l, ...r) { return o.call(this, l || "de-DE", ...r); };
      try { for (let i = 0; i < 4; i++) { H.toast("Tips +900 💰", "gold", { key: "sumtest" }); await new Promise(q => setTimeout(q, 60)); } out.push(...[...document.querySelectorAll("#toasts .toast")].map(e => e.textContent).filter(x => /Tips/.test(x))); } finally { Number.prototype.toLocaleString = o; } return out; })`);
    t.check("sums in a row add up whatever language the phone speaks", sums.some(x => x.includes("+3,600")), JSON.stringify(sums));
  }
  // 4. quiet isn't dead
  const a = await LINE(A); await sleep(15000); const b = await LINE(A);
  t.check("standing around for 15 s: no line is given up, and hardly a question asked", b.party.deaths === a.party.deaths && b.world.deaths === a.world.deaths && b.party.asks - a.party.asks <= 2 && b.world.asks - a.world.asks <= 1, JSON.stringify({ a, b }));
}
