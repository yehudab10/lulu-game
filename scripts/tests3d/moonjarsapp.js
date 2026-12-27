// 📱🫙 THE IPHONE APP HAS THE JARS LIKE THE WEBSITE (the owner, 2026-12-27: "the iOS app gets the notes as well"; only voice chat stays out of it). A page that IS the app (the bridge is there before
// the game's first line) and one from the web on the moon, both with a player name, the relay's switch on: the app asks, is offered an empty jar, and finds what the web page's player left. The note goes through whole.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), { moonDrop } = require("../lib/moonpage.js"), PORT = 26000 + ((process.pid + 7331) % 19000), JD = "__m.Jar.jarDebug";
const Q = `&space=1&moon=1&moonjars=1&enable=multiplayer,accounts,friends,party,phone,space,roadster,atmos,town,world,feel,foot,interiors,whatsnew&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, S2 = { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const DID = { down: 1, ate: 1, laid: 1, ima: 1, flag: 1, jar: 1 }, APP = () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }; };
const LISTEN = `(() => { const f = window.fetch; window.__asked = []; window.fetch = function (u, o) { __asked.push(String((u && u.url) || u)); return f.call(this, u, o); }; return true; })()`;
module.exports = {
  name: "moonjarsapp", fast: "real", query: Q, viewport: { width: 640, height: 360 }, save2d: Object.assign({}, S2, { mpName: "Kugel Kid" }), save3d: S3,
  async run(t) {
    Object.assign(process.env, { MOON: "1", MOONJARS: "1", ACCT_FAST: "1" }); const relay = await startRelay(PORT); for (const k of ["MOON", "MOONJARS", "ACCT_FAST"]) delete process.env[k]; setWallCap(4 * 60000); let B = null; const wait = ms => new Promise(q => setTimeout(q, ms));
    try {
      const A = hostPage(t); B = await guestPage(t, "the app", Object.assign({}, S2, { selectedSkin: "blue" }), Q, { width: 640, height: 360 }, S3, APP); const both = fn => Promise.all([A, B].map(fn));
      await both(P => P.L(LISTEN)); await both(P => P.L(`import("/3d/js/features/multiplayer/worldclock.js").then(m => (m.config(true), true))`)); if (!(await both(P => P.until(`["title", "playing"].includes(ctx.state) && ctx.worldClock.flags && ctx.worldClock.flags.moonjars === 1`, "the relay says yes to both", 90000))).every(Boolean)) return;
      const on = P => P.L(`import("/3d/js/features/space/moon/jar-net.js").then(m => m.switchOn())`), notes = P => P.L(`import("/3d/js/features/whatsnew/notes.js").then(m => m.NOTES.filter(n => n.id === "moon-jars").map(n => !!n.web))`);
      t.check("this page is the app, the other one isn't", await B.game(`ctx.native.active`) === true && await A.game(`!(ctx.native && ctx.native.active)`)); t.check("on for both", await on(A) === true && await on(B) === true);
      const nn = await notes(B); t.check("the What's-new line is for both", nn.length === 1 && nn[0] === false, JSON.stringify(nn));
      await A.game(`ctx.accounts.setName("KugelFan18")`); await B.game(`ctx.accounts.setName("Pickle42")`); await both(P => P.until(`ctx.accounts.on && !!ctx.accounts.name`, "an account", 30000)); await both(P => P.game(`(L3.startRun({ mode: "cruise", quick: true, s: 10200 }), true)`)); await both(P => P.until(`ctx.state === "playing" && ctx.mpNet.MP.connected`, "online", 60000));
      if (!(await both(P => moonDrop(P, P === A ? { x: 9.6, z: 34, yaw: 0 } : { x: 3, z: 24, yaw: 3 }, DID))).every(Boolean)) return;
      await both(P => P.until(`!!${JD}.J.own && !!${JD}.J.net`, "an empty jar for her", 40000)); const jars = await B.L(`__asked.filter(u => u.includes("/moon/jar/"))`); t.check("the app asked the relay about jars", jars.some(u => u.endsWith("/look")), JSON.stringify(jars));
      const N = f => `import("/3d/js/features/space/moon/jar-net.js").then(async m => { ${f} })`, W1 = "Hello up there! The chicken says hi.", l = await A.L(N(`return m.leave({ k: "abcdefgh1234", th: 1, t: ${JSON.stringify(W1)}, x: -20, z: 40 });`)), k = await B.L(N(`return m.look();`)), o = k && k.jar ? await B.L(N(`return m.open(${k.jar.i});`)) : null;
      t.check("the web page leaves one, the app finds it and reads it", !!(l && l.ok && o && o.t === W1 && o.u === "KugelFan18"), JSON.stringify([l, k, o]));
      const l2 = await B.L(N(`return m.leave({ k: "abcdefgh5678", th: 2, t: "Thank you, I waved back.", x: -20, z: 40 });`)); t.check("the app leaves one, too", !!(l2 && l2.ok), JSON.stringify(l2)); t.check("a phone number doesn't go in from the app either", (r => !!r && r.why === "text")(await B.L(N(`return m.leave({ k: "abcdefgh9012", th: 2, t: "call 917 555 0143", x: -20, z: 40 });`))));
    } catch (e) { t.check("moonjarsapp threw", false, String(e && e.stack || e).slice(0, 700)); }
    finally { if (B) { t.check("no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
