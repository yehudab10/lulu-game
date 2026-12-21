// 👯 "SAYS HE'S NOT PLAYING EVEN THO HE IS" (ci/presence; the owner, 2026-12-21: "My friend is still having issues being in a
// multiplayer server with me. We are friends but says he's not playing even tho he is.") — two real pages against the
// LOCAL relay, an owner-like name and a long mixed-case one ("HeshyInThePool": a username can't hold spaces).
//   NAMES      friends by name; each sees the other PLAYING — on the title and driving
//   SILENT     B's phone sleeps / hands over Wi-Fi↔cellular: B's doorbell socket goes SILENT but still says OPEN (no close
//              ever comes). Was: B's game sat in a doorbell nobody could reach for the rest of the session → A saw B "not
//              playing" for good, while B still saw A. Now the doorbell notices, opens again and knocks → A sees B again.
//   SECRETS    the two sides hold DIFFERENT secrets for each other (one from an in-person handshake, one from the keys after a
//              remove + add by name): neither could read the other — "not playing" both ways for good. Now the secret from
//              the long-term keys opens the card → both move to it, without un-friending.
//   TRUTH      a friend who closed the game reads "not playing"; 👯 ⚙️ › 🩺 Friends check lists each friend with no ids /
//              doorbells / secrets; the 🐞 bug report carries it with the friends' names left out
const { startRelay, waitOn, setWallCap } = require("../lib/party3d.js");
const PORT = 33500 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,party,openworld,foot,atmos,phone,friends,bugreport&mpurl=${encodeURIComponent(URL)}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// (init script) a WebSocket that can go SILENT while it still says OPEN — what a phone's socket does after sleep / a handoff
function silentSockets() {
  const WS = window.WebSocket, RS = Object.getOwnPropertyDescriptor(WS.prototype, "readyState").get;
  class ZWS extends WS {
    constructor(u, p) { super(u, p); this.__z = false; (window.__wsList = window.__wsList || []).push(this); }
    get readyState() { return this.__z ? 1 : RS.call(this); }
    send(d) { if (!this.__z) super.send(d); }
    zombie() { this.__z = true; try { super.close(); } catch (e) { /* */ } }
  }
  for (const k of ["onopen", "onmessage", "onclose", "onerror"]) {
    const d = Object.getOwnPropertyDescriptor(WS.prototype, k);
    Object.defineProperty(ZWS.prototype, k, { get() { return d.get.call(this); }, set(f) { d.set.call(this, f ? function (e) { if (!this.__z) return f.call(this, e); } : f); }, configurable: true });
  }
  window.WebSocket = ZWS;
  window.__silence = re => { let n = 0; for (const w of window.__wsList || []) if (!w.__z && re.test(w.url) && RS.call(w) === 1) { w.zombie(); n++; } return n; };
}

async function phone(t, label) {
  const browser = t.page.context().browser();
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e && e.stack || e)));
  page.on("console", m => { const x = m.text(); if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|net::/.test(x)) errors.push(x); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(silentSockets);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("__seeded")) localStorage.setItem("luluSaveV2", JSON.stringify({ totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }));
    sessionStorage.setItem("__seeded", "1");
  });
  const base = t.page.url().split("/3d/")[0];
  await page.goto(`${base}/3d/?test${Q}&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00`);
  const P = {
    label, page, errors,
    L: code => page.evaluate(code),
    game: code => page.evaluate(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return (${code}); })()`),
    async until(code, what, ms = 90000) {
      if (await waitOn(page, `(() => { try { return !!(${code}); } catch (e) { return false; } })()`, ms)) return true;
      t.check(`${label}: ${what}`, false, "timed out");
      return false;
    },
  };
  await P.until(`window.__lulu3d && __lulu3d.state === "title"`, "boots to the title");
  await P.until(`ctx.accounts.on`, "account up");
  return P;
}
async function play(P) {
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await P.until(`__lulu3d.state === "playing"`, `${P.label}: drives`);
  await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
}
const FR = `import("./js/features/friends/store.js")`;
const rec = (P, fid) => P.L(`${FR}.then(m => { const f = m.friend(${JSON.stringify(fid)}); return f ? { b: f.b, s: f.s, ready: m.ready(f), bell: m.me().bell } : null; })`);
const presence = (P, fid) => P.game(`((ctx.friends.list.find(f => f.f === ${JSON.stringify(fid)}) || {}).presence || {})`);
/** Knock now and then until `fid` shows as playing (or not) — the way 👯 would. */
async function shows(P, fid, on, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    await P.game(`ctx.friends.check()`);
    await sleep(1200);
    if (!!(await presence(P, fid)).on === on) return true;
  }
  return false;
}

module.exports = {
  name: "friendsplaying",
  viewport: { width: 640, height: 360 },
  query: "",
  async run(t) {
    setWallCap(10 * 60000);
    const relay = await startRelay(PORT);
    const pages = [];
    try {
      const A = await phone(t, "A"); pages.push(A);
      const B = await phone(t, "B"); pages.push(B);
      // ── NAMES ──
      const nA = await A.game(`ctx.accounts.setName("Yehuda")`), nB = await B.game(`ctx.accounts.setName("HeshyInThePool")`);
      t.check("NAMES: 'Yehuda' and 'HeshyInThePool' are taken", !!(nA && nA.ok && nB && nB.ok), JSON.stringify([nA, nB]));
      t.check("NAMES: …a name with spaces can't be an account name", (await A.game(`ctx.accounts.rules.check("Heshy in the pool")`)) !== "");
      const idA = await A.game(`ctx.player.id()`), idB = await B.game(`ctx.player.id()`);
      t.check("NAMES: B asks A by name", await B.game(`ctx.friends.askByName("yehuda")`) === "sent");
      await A.until(`ctx.accounts.hello(true).then(() => 0) && ctx.friends.requests.inReq.length === 1`, "A gets the ask", 30000);
      t.check("NAMES: A says yes", await A.game(`ctx.friends.answer(${JSON.stringify(idB)}, true)`) === "friends");
      let both = false;
      for (let k = 0; k < 60 && !both; k++) { both = (await rec(A, idB) || {}).ready && (await rec(B, idA) || {}).ready; if (!both) await sleep(700); }
      t.check("NAMES: the sealed cards cross", both);
      t.check("NAMES: on the title, A sees B playing", await shows(A, idB, true, 30000));
      t.check("NAMES: …and B sees A", await shows(B, idA, true, 30000));
      t.check("NAMES: …under their names", await A.game(`(ctx.friends.list.find(f => f.f === ${JSON.stringify(idB)}) || {}).label`) === "HeshyInThePool" && /^Yehuda\b/.test(await B.game(`(ctx.friends.list.find(f => f.f === ${JSON.stringify(idA)}) || {}).label`)));      // (+ its 🛡️ badge)
      await play(A); await play(B);
      t.check("NAMES: driving, A sees B playing", await shows(A, idB, true, 30000));
      t.check("NAMES: …and B sees A", await shows(B, idA, true, 30000));

      // ── SILENT: B's doorbell socket goes quiet but still says OPEN ──
      const bellB = (await rec(B, idA)).bell;
      t.check("SILENT: B's doorbell socket goes silent (no close comes)", await B.L(`window.__silence(/\\/room\\/B${bellB}$/)`) === 1);
      await sleep(1500);
      const t0 = Date.now();
      const back = await shows(A, idB, true, 90000);
      t.check("SILENT: A sees B playing again by itself (was: 'not playing' for the rest of B's session)", back, `${Math.round((Date.now() - t0) / 1000)} s`);
      t.check("SILENT: …B's game opened its doorbell again", await B.game(`/reopened [1-9]/.test(ctx.friends.checkText())`), await B.game(`ctx.friends.checkText()`));
      t.check("SILENT: …and B still sees A", await shows(B, idA, true, 30000));

      // ── SECRETS: B holds a different secret for A than A holds for B (an old in-person one) ──
      await B.L(`${FR}.then(m => { const f = m.friend(${JSON.stringify(idA)}); f.s = "Q".repeat(43); delete f.ks; delete f.cin; f.pb = ""; return import("./js/core/save.js").then(s => (s.saveNow(), true)); })`);
      // (what each side knew of the other is forgotten: from here on only what the doorbells answer counts)
      const forget = (P, fid) => P.L(`import("./js/features/friends/bell.js").then(m => (m.seen.delete(${JSON.stringify(fid)}), true))`);
      await forget(A, idB); await forget(B, idA);
      let healed = false;
      for (let k = 0; k < 40 && !healed; k++) {
        await B.game(`ctx.accounts.hello(true)`); await A.game(`ctx.accounts.hello(true)`);
        await sleep(1000);
        const a = await rec(A, idB), b = await rec(B, idA);
        healed = !!(a && b && a.s === b.s);
      }
      t.check("SECRETS: both sides move to the secret from their keys (no un-friending)", healed);
      t.check("SECRETS: A sees B playing again", await shows(A, idB, true, 30000));
      t.check("SECRETS: B sees A playing again", await shows(B, idA, true, 30000));
      t.check("SECRETS: still friends on both sides", await A.game(`ctx.friends.list.length`) === 1 && await B.game(`ctx.friends.list.length`) === 1);

      // ── TRUTH ──
      await A.game(`(ctx.phone.openPhone("friends", { set: 1 }), true)`);
      t.check("TRUTH: 👯 ⚙️ has 🩺 Friends check", await A.until(`!!document.getElementById("frCheck")`, "the row", 20000));
      await A.L(`document.getElementById("frCheck").click()`);
      t.check("TRUTH: the check names B and says PLAYING", await A.until(`/HeshyInThePool: PLAYING/.test((document.getElementById("frCheckTxt") || {}).textContent || "")`, "the check", 30000), await A.L(`(document.getElementById("frCheckTxt") || {}).textContent`));
      const txt = await A.L(`document.getElementById("frCheckTxt").textContent`);
      const secrets = [idA, idB, (await rec(A, idB)).b, (await rec(A, idB)).bell, (await rec(A, idB)).s];
      t.check("TRUTH: …with no ids, doorbells or secrets in it", secrets.every(x => !txt.includes(x)), txt);
      const bug = await A.L(`import("./js/features/bugreport/index.js").then(m => m.details())`);
      t.check("TRUTH: the 🐞 bug report carries the check, friends' names left out", /Friends check/.test(bug) && /friend 1: PLAYING/.test(bug) && !bug.includes("HeshyInThePool"), bug.slice(0, 900));
      await A.game(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      await B.page.close(); pages.splice(pages.indexOf(B), 1);
      t.check("TRUTH: B closed the game → A sees 'not playing'", await shows(A, idB, false, 40000));
      await A.game(`(ctx.phone.openPhone("friends"), true)`);
      t.check("TRUTH: …and the row says so", await A.until(`/not playing/.test((document.getElementById("frF_${idB}") || {}).textContent || "")`, "the row", 20000), await A.L(`(document.getElementById("frF_${idB}") || {}).textContent`));
    } catch (e) {
      t.check("friendsplaying threw", false, String(e && e.stack || e).slice(0, 500));
    } finally {
      for (const g of pages) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).join(" | ").slice(0, 600)); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};
