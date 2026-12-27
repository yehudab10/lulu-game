// 📱 THE IPHONE APP HAS NO VOICE CHAT (features/voice/gate.js; the owner, 2026-12-27: "keep it off from the app version for now"). A page that IS the app (the bridge is there before the
// game's first line) in a group with a page from the web that has joined and talks: nothing of it exists there, and the microphone and the connections are never touched.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends,whatsnew&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 390, height: 700 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const APP = () => {
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} };
  const T = window.__touched = [];
  for (const k of ["RTCPeerConnection", "webkitRTCPeerConnection"]) Object.defineProperty(window, k, { configurable: true, get() { T.push(k); return undefined; } });
  const md = navigator.mediaDevices; if (md) for (const k of ["getUserMedia", "enumerateDevices"]) Object.defineProperty(md, k, { configurable: true, get() { T.push(k); return () => Promise.reject(new Error("no")); } });
};
module.exports = {
  name: "voiceapp", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const A = hostPage(t); let B = null;
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000);
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`); B = await guestPage(t, "the app", save("Latke Legend"), `${Q}&party=${code}&with=${ua}&voice=1`, VP, LOW, APP);
      await Promise.all([A, B].map(P => P.until(`ctx.party && ctx.party.players.length === 2 && ["playing", "footRun"].includes(ctx.state)`, "together", 60000)));
      const ub = await B.game(`ctx.party.uid`); await A.until(`ctx.voice.available`, "the web page has its button", 10000); await A.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`); await A.until(`ctx.voice.mic === "live"`, "the web page talks", 15000);
      await B.page.keyboard.press("k"); await B.L(`(__lulu3d.ctx.party._debug.N && 1)`); await sleep(3500);
      const b = await B.L(`(async () => { const m = await import("./js/core/ctx.js"), n = await import("./js/features/whatsnew/notes.js"), ctx = m.ctx; ctx.phone.open && ctx.phone.open("owparty"); await new Promise(r => setTimeout(r, 1200));
        return { native: ctx.native.active, voice: ctx.voice, btn: !!document.getElementById("voiceBtn"), marks: document.querySelectorAll("[data-vc], #vcMe, #vcMute").length, phone: document.body.textContent.includes("voice"), rows: m.menuItems("settings").filter(i => /voice|microphone/i.test(i.id + i.label)).length,
          vo: ctx.party._debug.N.vo || null, body: document.body.classList.contains("vc-on"), hold: (await import("./js/input.js")).input.onStickHold, notes: n.NOTES.filter(x => /voice chat|in your group.*talk|talk.*group|your microphone/i.test(x.title + x.text) && !x.web).map(x => x.id), code: performance.getEntriesByType("resource").some(r => /voice\\/call/.test(r.name)), css: [...document.querySelectorAll("style")].some(s => /#voiceBtn \\{/.test(s.textContent)) && getComputedStyle(document.body).display, touched: window.__touched }; })()`);
      t.check("this page is the app", b.native === true); t.check("no voice, no button, no row in the phone, no setting, no key", b.voice === null && !b.btn && b.marks === 0 && b.rows === 0 && !b.body && !b.hold, JSON.stringify(b));
      t.check("the calls' code isn't even loaded, and nothing is said about her voice", !b.code && b.vo === null); t.check("no What's-new line about it", b.notes.length === 0, b.notes.join());
      t.check("the microphone and the connections were never touched", b.touched.length === 0, b.touched.join());
      t.check("her friend on the web sees that she has none", await A.game(`ctx.voice.kind("${ub}")`) === "no" && /No voice chat/.test(await A.game(`ctx.voice.friendRows("${ub}")`)) && await A.game(`ctx.voice.debug().peers.length`) === 0);
      // every other way of being an app's shell is a no as well; a page from the web is a yes
      const g = await A.L(`(async () => { const m = await import("./js/features/voice/gate.js"), out = [m.allowed()]; for (const c of [{ isNativePlatform: () => true }, { getPlatform: () => "ios" }, { getPlatform: () => "android" }, {}, { isNativePlatform: () => { throw 1; } }]) { window.Capacitor = c; out.push(m.allowed()); }
        window.Capacitor = { isNativePlatform: () => false, getPlatform: () => "web" }; out.push(m.allowed()); delete window.Capacitor; document.documentElement.classList.add("native-app"); out.push(m.allowed()); document.documentElement.classList.remove("native-app"); out.push(m.allowed()); return out; })()`);
      t.check("in doubt: no", JSON.stringify(g) === JSON.stringify([true, false, false, false, false, false, true, false, true]), JSON.stringify(g));
    } catch (e) { t.check("voiceapp threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
