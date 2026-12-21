// 👯 THE FRIENDS SCREEN IS SIMPLE (ci/friends-simple; the owner, 2026-12-15: "really simple with friends rather than all
// these buttons and features") — one page on a phone held upright, against the LOCAL relay (never production); the other
// players are raw accounts on that relay.
//   HOME       nothing but: [one line when friends can't see me] · asks · my friends · ➕ Add a friend · ⚙️ Settings
//   ASKS       "X wants to be friends" is answered ON its row (✓ Yes → a friend · ✗ No → gone); her name opens her page
//              (Block · Report live there)
//   FRIENDS    one row each: playing → where she is + ▶ Join; not playing → greyed; a name → her page (Remove · Block)
//   ADD        ONE page: pick a name first → type her name → the ask I sent waits there (tap = cancel); under it the
//              other ways (a link · a friend code · a 4-letter code · players near you)
//   SETTINGS   ONE page: who can join me · friend requests from · appear offline · blocked players
//   STATUS     appear offline → "You appear offline." + Show me · Play online off → why + Turn on · the relay gone →
//              "Can't reach the game server" · a solo copy of the app → why; nothing when all is well
//   CONTROLLER the D-pad walks it (← → between a name and its ▶ Join), ○ goes up ONE page and lands on the row she left
const { startRelay, setWallCap } = require("../lib/party3d.js");
const PORT = 34000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const HTTP = `http://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,party,openworld,foot,atmos,phone,friends&mpurl=${encodeURIComponent(URL)}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const rid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const rsec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]).join("");
const letters = n => Array.from({ length: n }, () => "abcdefghjkmnpqrstvwxyz"[Math.floor(Math.random() * 22)]).join("");
const post = async (p, b) => { await sleep(450); return fetch(HTTP + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(r => r.json()).catch(() => null); };
/** Another player: a raw account on the local relay, with a name. */
async function account(base) {
  const X = { pid: rid(), sec: rsec(), name: (base + letters(5)).slice(0, 15) };
  await post("/acct/hello", { pid: X.pid, sec: X.sec });
  X.named = await post("/acct/name", { pid: X.pid, sec: X.sec, name: X.name });
  return X;
}
const J = JSON.stringify;
/** The ids of every control on the app's page right now, in order. */
const IDS = `[...document.querySelectorAll("#lpApp button, #lpApp .nav")].filter(b => b.offsetParent !== null).map(b => b.id)`;
const FOCUS = `((document.querySelector("#lpApp .focus") || {}).id || "")`;
const STATUS = `(() => { const s = document.getElementById("frStatus"); return s ? { why: s.dataset.why, text: s.querySelector("span").textContent, fix: (s.querySelector("#frFix") || {}).textContent || "" } : null; })()`;
const TEXT = `((document.getElementById("lpApp") || {}).textContent || "")`;
const UI = `import("./js/features/friends/ui.js")`;
// (the relay takes one call per account every 0.4 s — a player's taps are never that close together, a test's are: wait
//  before a tap that talks to the server, and ask again while waiting for its answer to show)
const calm = () => sleep(700);
const HELLO = `__lulu3d.ctx.accounts.hello(true)`;
const OLD_HOME_ROWS = ["frHost", "frPcode", "frCode", "frNear", "frPick", "frJoinSet", "frWho", "frHide", "frEdit", "frBlocked"];

module.exports = {
  name: "friendsui",
  viewport: { width: 390, height: 844 },
  query: Q,
  save2d: { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    try { await body(t, relay); }
    catch (e) { t.check("friendsui threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { relay.kill(); }
  },
};

async function body(t, relay) {
  const g = t.game, L = t.L;
  const click = async sel => { const ok = await L(`(() => { const b = document.querySelector(${J("#lpApp " + sel)}); if (b) b.click(); return !!b; })()`); await t.frames(3); return ok; };
  const has = sel => L(`!!document.querySelector(${J("#lpApp " + sel)})`);
  const redraw = async () => { await L(`${UI}.then(m => (m.refresh(true), true))`); await t.frames(3); };
  const openFriends = async () => { await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), true)`); await t.frames(3); await g(`(ctx.phone.openPhone("friends"), true)`); await t.frames(4); };

  await g(`ctx.accounts.hello(true)`);
  if (!await t.until(`__lulu3d.ctx.accounts.on`, "her account is up (the local relay)", 60000)) return;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
  if (!await t.until(`__lulu3d.ctx.mp._debug.connected`, "online (the everyone world)", 60000)) return;

  // ── HOME, nobody yet: two rows and a line ──
  await openFriends();
  let ids = await L(IDS);
  t.check("home, no friends yet: just ➕ Add a friend + ⚙️ Settings", ids.join() === "frAdd,frSet", ids.join());
  t.check("…and it says so in one line (\"No friends yet.\")", /No friends yet\./.test(await L(TEXT)));
  t.check("all is well (online, not hidden): no status line", await L(STATUS) === null, J(await L(STATUS)));
  t.check("no section headings on the home view", !await has(".ow-sec"));
  await t.shot("home-empty");

  // ── ➕ ADD: one page. No name yet → pick one first, then her name ──
  await click("#frAdd");
  ids = await L(IDS);
  t.check("➕ Add a friend, no name yet: Pick your name first", ids[0] === "frPick" && !ids.includes("frName"), ids.join());
  t.check("…and the other ways as rows under it: a link · a friend code · a 4-letter code · players near you", ["frHost", "frCode", "frPcode", "frNear"].every(i => ids.includes(i)), ids.join());
  await t.shot("add-noname");
  await click("#frPick");
  if (!await t.until(`!!document.getElementById("frMyName")`, "the pick-a-name page", 20000)) return;
  const me = ("zz_ui_" + letters(6)).slice(0, 15);
  await t.page.fill("#frMyName", me);
  await click("#frTake");
  t.check("picked a name → straight on to typing her friend's name", await t.until(`!!document.getElementById("frName")`, "the name box", 30000) && await g(`ctx.player.name()`) === me);

  // the other players: D + E ask her, G is someone she asks
  const D = await account("zz_ui_D"), E = await account("zz_ui_E"), G = await account("zz_ui_G");
  t.check("three other players have names", [D, E, G].every(x => x.named && x.named.ok !== false), J([D.named, E.named, G.named]).slice(0, 200));

  // typing: a passing update leaves the box alone; her own tap keeps what she typed
  await t.page.fill("#frName", "abc");
  await L(`${UI}.then(m => (m.refresh(), true))`); await t.frames(3);
  t.check("typing: a passing update doesn't take the box from under her fingers", await L(`document.activeElement && document.activeElement.id === "frName" && document.activeElement.value === "abc"`));
  await redraw();
  t.check("…and a re-draw keeps what she typed", await L(`(document.getElementById("frName") || {}).value`) === "abc");
  // an ask she sends waits on THIS page (tap = cancel)
  await t.page.fill("#frName", G.name.toLowerCase());
  await calm(); await click("#frSendName");
  t.check("she asks G by name → \"Sent!\"", await t.until(`/Sent!/.test((document.getElementById("frAddMsg") || {}).textContent || "")`, "the sent line", 30000));
  t.check("…and \"Asked G\" waits on the Add page", await t.until(`[...document.querySelectorAll("#lpApp [data-oq]")].some(b => b.textContent.includes(${J(G.name)}))`, "the waiting row", 20000));
  await t.shot("add-named");
  await calm(); await click("[data-oq]");
  t.check("…a tap cancels it", await t.until(`(${HELLO}, !document.querySelector("#lpApp [data-oq]") && !__lulu3d.ctx.friends.requests.outReq.length)`, "cancelled", 30000));

  // ── CONTROLLER: a code page is two pages deep — ○ goes up ONE page each time ──
  await click("#frCode");
  t.check("Add by code: her 6-letter friend code", /^[A-HJ-NP-Z2-9]{6}$/.test(await g(`ctx.friends.code`)), await g(`ctx.friends.code`));
  await t.tap(1);
  t.check("○ on the code page → back on the Add page, on the row she left", await has("#frHost") && await L(FOCUS) === "frCode", await L(FOCUS));
  t.check("…and the code closed with its screen", await g(`ctx.friends.code`) === "");
  await click("#frPcode");
  t.check("Join with a code: the letter pad", await has("#frPk_A") && await has("#frPgo"));
  await t.tap(1);
  t.check("○ → the Add page again", await has("#frHost") && await L(FOCUS) === "frPcode", await L(FOCUS));

  // ── ASKS: answered right on the row ──
  await post("/acct/ask", { pid: D.pid, sec: D.sec, to: me });
  await post("/acct/ask", { pid: E.pid, sec: E.sec, to: me });
  await t.until(`(${HELLO}, __lulu3d.ctx.friends.requests.inReq.length === 2)`, "both asks arrive", 30000);
  await t.tap(1);
  t.check("○ → the home view, on ➕ Add a friend", await has("#frSet") && await L(FOCUS) === "frAdd", await L(FOCUS));
  await t.until(`document.querySelectorAll("#lpApp [data-rq]").length === 2`, "two asks on the home view", 20000);
  ids = await L(IDS);
  const want = [D, E].flatMap(x => ["frRq_" + x.pid, "frRy_" + x.pid, "frRn_" + x.pid]);
  t.check("each ask is ONE row: her name + ✓ Yes + ✗ No", want.every(i => ids.includes(i)) && ids.length === 8, ids.join());
  t.check("…the row says who and what (\"wants to be friends\")", await L(`document.getElementById(${J("frRq_" + D.pid)}).textContent.includes(${J(D.name)}) && /wants to be friends/.test(document.getElementById(${J("frRq_" + D.pid)}).textContent)`));
  const fit = await L(`(() => { const scr = document.querySelector("#screenCard.lphone .lp-scr").getBoundingClientRect(); const bad = [];
    for (const b of document.querySelectorAll("#lpApp button")) { const r = b.getBoundingClientRect(); if (r.width < 43.5 || r.height < 39.5) bad.push(b.id + " " + Math.round(r.width) + "×" + Math.round(r.height)); if (r.right > scr.right + 1 || r.left < scr.left - 1) bad.push(b.id + " off the handset"); }
    for (const b of document.querySelectorAll("#lpApp .fr-two")) { const k = [...b.children].map(c => c.getBoundingClientRect()); for (let i = 1; i < k.length; i++) if (k[i].left < k[i - 1].right - 1) bad.push("overlap in " + b.firstChild.id); }
    for (const b of document.querySelectorAll("#lpApp .lp-tx b")) { if (b.scrollWidth > b.clientWidth + 1) bad.push("name cut: " + b.textContent); }
    return bad; })()`);
  t.check("upright phone: every tap ≥ 44 × 40, inside the handset, nothing overlapping, names whole", !fit.length, fit.join(" | "));
  await t.shot("home-asks");
  // her name → her page: Block + Report live there; ○ → back on her row
  await click("#frRq_" + E.pid);
  t.check("an asker's name → her page with Block + Report this name", await has("#frRb") && await has("#frRr") && await has("#frRy") && await has("#frRn"));
  await t.tap(1);
  t.check("○ → the home view, on her row", await L(FOCUS) === "frRq_" + E.pid, await L(FOCUS));
  // ✓ Yes, in place
  await calm(); await click("#frRy_" + D.pid);
  t.check("✓ Yes on the row → D is a friend", await t.until(`(${HELLO}, __lulu3d.ctx.friends.list.some(f => f.f === ${J(D.pid)}))`, "D on the list", 30000));
  await t.until(`!document.getElementById(${J("frRq_" + D.pid)}) && !!document.getElementById(${J("frF_" + D.pid)})`, "the ask became a friend row", 20000);
  t.check("…answered in place: still the home view, the ask is now her row in the list", await has("#frAdd") && !await has("#frRy") && await has("#frF_" + D.pid) && !await has("#frRq_" + D.pid));
  t.check("…under her own name", (await L(`document.getElementById(${J("frF_" + D.pid)}).textContent`)).includes(D.name), await L(`document.getElementById(${J("frF_" + D.pid)}).textContent`));
  // ✗ No, in place
  await calm(); await click("#frRn_" + E.pid);
  t.check("✗ No on the row → the ask is gone, E is not a friend", await t.until(`(${HELLO}, !__lulu3d.ctx.friends.requests.inReq.length && !document.querySelector("#lpApp [data-rq]"))`, "E's ask gone", 30000) && !await g(`ctx.friends.list.some(f => f.f === ${J(E.pid)})`));
  t.check("…and no pop-up answered for her (still the home view)", await has("#frAdd") && await has("#frSet"));

  // ── THE LIST: one row per friend ──
  // (P: a friend who is PLAYING — put on the list by hand, with no doorbell, so nothing knocks and un-says it)
  const P = rid();
  await L(`Promise.all([import("./js/features/friends/store.js"), import("./js/features/friends/bell.js")]).then(([st, bl]) => { st.S.list.push({ f: ${J(P)}, n: "Latke Legend", sk: "gold", at: Date.now() }); bl.seen.set(${J(P)}, { on: true, w: "in Midwood", i: "🚗", j: "ask", at: Date.now(), from: "knock" }); return true; })`);
  await redraw();
  ids = await L(IDS);
  t.check("the home view is the friends + two rows, nothing else", ids.join() === ["frF_" + P, "frJ_" + P, "frF_" + D.pid, "frAdd", "frSet"].join(), ids.join());
  t.check("none of the old rows are on the home view", !OLD_HOME_ROWS.some(i => ids.includes(i)) && !await has(".ow-sec") && !await has(".lp-hero"), ids.join());
  const rows = await L(`(() => { const p = document.getElementById(${J("frF_" + P)}), d = document.getElementById(${J("frF_" + D.pid)}), j = document.getElementById(${J("frJ_" + P)}); return { p: p.textContent, pOff: p.classList.contains("fr-off"), j: j.textContent, d: d.textContent, dOff: d.classList.contains("fr-off"), dJoin: !!document.getElementById(${J("frJ_" + D.pid)}) }; })()`);
  t.check("playing: where she is + ▶ Join", /Latke Legend #\d\d/.test(rows.p) && /in Midwood/.test(rows.p) && !rows.pOff && /Join/.test(rows.j), J(rows));
  t.check("not playing: greyed, \"not playing\", no Join", rows.dOff && /not playing|connects when they next play/.test(rows.d) && !rows.dJoin, J(rows));      // (ci/presence: D's card never came — the row says so)
  await t.shot("home-friends");
  // CONTROLLER: ↓ walks the rows, → goes from her name to ▶ Join, ← back
  await L(`import("./js/hud.js").then(H => H.setFocus(${J("frF_" + P)}))`);
  await t.tap(15);
  t.check("D-pad → on a playing friend: ▶ Join", await L(FOCUS) === "frJ_" + P, await L(FOCUS));
  await t.tap(14);
  t.check("D-pad ←: her name again", await L(FOCUS) === "frF_" + P, await L(FOCUS));
  await t.tap(13);
  t.check("D-pad ↓: the next friend", await L(FOCUS) === "frF_" + D.pid, await L(FOCUS));
  await t.tap(13); await t.tap(13);
  t.check("…↓ ↓: ➕ Add a friend, then ⚙️ Settings", await L(FOCUS) === "frSet", await L(FOCUS));
  // a friend who takes no visitors: no ▶ Join on her row
  await L(`import("./js/features/friends/bell.js").then(bl => { bl.seen.get(${J(P)}).j = "nobody"; return true; })`);
  await redraw();
  t.check("a playing friend who lets nobody join: no ▶ Join", await has("#frF_" + P) && !await has("#frJ_" + P));
  await L(`import("./js/features/friends/bell.js").then(bl => { bl.seen.get(${J(P)}).j = "ask"; return true; })`);
  // her name → her small page
  await click("#frF_" + P);
  ids = await L(IDS);
  t.check("a playing friend's name → her page: Join · Remove · Block", ids.join() === "frJ,frRm,frBl,frBack", ids.join());
  await t.tap(1);
  t.check("○ → the home view, on her row", await L(FOCUS) === "frF_" + P, await L(FOCUS));
  await click("#frF_" + D.pid);
  ids = await L(IDS);
  t.check("a not-playing friend's row → her page: Remove · Block (no Join)", ids.join() === "frRm,frBl,frBack", ids.join());
  await click("#frRm");
  t.check("Remove → back on the home view, she's off the list", await has("#frAdd") && !await has("#frF_" + D.pid) && !await g(`ctx.friends.list.some(f => f.f === ${J(D.pid)})`));
  await click("#frF_" + P);
  await click("#frBl");
  t.check("Block → off the list, on the blocked list", await has("#frAdd") && !await has("#frF_" + P) && await g(`ctx.friends.list.length === 0 && ctx.friends.blocked.length === 1`));

  // ── ⚙️ SETTINGS: one page ──
  await click("#frSet");
  ids = await L(IDS);
  t.check("⚙️ Settings: who can join me · friend requests from · appear offline · blocked players · 🩺 friends check", ids.join() === "frJoinSet,frWho,frHide,frBlocked,frCheck,frBack", ids.join());
  await t.shot("settings");
  const j0 = await g(`ctx.friends.join`);
  await click("#frJoinSet");
  t.check("who can join me: a tap changes it", await g(`ctx.friends.join`) !== j0 && (await L(TEXT)).includes("Who can join me:"), await g(`ctx.friends.join`));
  await g(`(ctx.friends.join = ${J(j0)}, true)`);
  await click("#frBlocked");
  t.check("blocked players: her own page", await has("[data-ub]"));
  await click("[data-ub]");
  t.check("…a tap unblocks", await g(`ctx.friends.blocked.length`) === 0);
  await t.tap(1);
  t.check("○ on the blocked page → Settings (one page up, not the home view)", await has("#frJoinSet") && !await has("#frAdd"));
  // 🙈 appear offline → the status line on the home view, and its one tap undoes it
  await click("#frHide");
  t.check("appear offline: On", await g(`ctx.friends.hidden`) === true);
  await t.tap(1);
  t.check("○ → the home view", await has("#frAdd") && await has("#frSet"));

  // ── THE STATUS LINE: only when friends can't see her — why, and a one-tap fix ──
  let st = await L(STATUS);
  t.check("appears offline → \"You appear offline.\" + Show me", !!st && st.why === "hidden" && st.text === "You appear offline." && st.fix === "Show me", J(st));
  t.check("…it is the very first thing on the page", await L(`document.getElementById("lpApp").firstElementChild.id`) === "frStatus");
  await t.shot("status-hidden");
  await click("#frFix");
  t.check("Show me → she's visible again, the line is gone", await g(`ctx.friends.hidden`) === false && await L(STATUS) === null, J(await L(STATUS)));
  // ⚙️ Play online off — with the controller: the fix is where the cursor starts
  await g(`(ctx.mp.setOnline(false), true)`);
  await t.until(`!__lulu3d.ctx.mp._debug.want`, "Play online is off", 20000);
  await openFriends();
  st = await L(STATUS);
  t.check("Play online off → \"Play online is off. Friends can't see you out in the world.\" + Turn on", !!st && st.why === "online" && /^Play online is off\. Friends can't see you out in the world\.$/.test(st.text) && st.fix === "Turn on", J(st));
  t.check("…the cursor starts on the fix", await L(FOCUS) === "frFix", await L(FOCUS));
  await t.shot("status-online-off");
  await t.tap(0);
  t.check("✕ → Play online is on again", await g(`ctx.mp.online`) === true);
  await g(`(ctx.phone.closePhone(), true)`);
  await t.until(`__lulu3d.ctx.mp._debug.connected`, "back online", 60000);
  await openFriends();
  t.check("…and once she's connected there is no line", await L(STATUS) === null, J(await L(STATUS)));
  // a solo copy of the app (it needs an update): say why — there's no tap that fixes it
  await g(`(() => { const N = ctx.native = ctx.native || {}; N.ota = N.ota || {}; window.__soloWas = Object.getOwnPropertyDescriptor(N.ota, "solo"); Object.defineProperty(N.ota, "solo", { get: () => true, configurable: true }); return true; })()`);
  await redraw();
  st = await L(STATUS);
  t.check("a solo copy of the app → it says why, no fix to tap", !!st && st.why === "solo" && /playing solo/.test(st.text) && /needs an update/.test(st.text) && /Friends can't see you\./.test(st.text) && !st.fix, J(st));
  await g(`(() => { const o = ctx.native.ota; if (window.__soloWas) Object.defineProperty(o, "solo", window.__soloWas); else delete o.solo; return true; })()`);
  await redraw();
  t.check("…gone when the copy is fine", await L(STATUS) === null, J(await L(STATUS)));
  // the game server can't be reached
  relay.kill();
  await g(`(ctx.phone.closePhone(), true)`);
  if (await t.until(`__lulu3d.ctx.mp._debug.want && !__lulu3d.ctx.mp._debug.connected`, "the relay is gone", 60000)) {
    await openFriends();
    st = await L(STATUS);
    t.check("the relay gone → \"Can't reach the game server right now. Trying again…\"", !!st && st.why === "server" && /^Can't reach the game server right now\. Trying again…$/.test(st.text) && !st.fix, J(st));
    await t.shot("status-server");
  }
  // ○ from the home view: the phone's own home screen
  await t.tap(1);
  t.check("○ on the home view → the phone's home screen", await g(`ctx.phone.isOpen`) && !await L(`!!document.getElementById("lpApp")`));
  await g(`(ctx.phone.closePhone(), true)`);
}
