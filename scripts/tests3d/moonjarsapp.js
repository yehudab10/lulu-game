// 📱🫙 THE IPHONE APP HAS NO PLAYERS' JARS (features/space/moon/jar-net.js › switchOn; the owner, 2026-12-27: website only until Apple has approved the first version). The relay has them on; a page that IS
// the app (the bridge is there before the game's first line) and one from the web stand on the moon, both with a player name: the web one is offered an empty jar, the app asks the relay nothing at all.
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
      await both(P => P.L(LISTEN)); await both(P => P.L(`import("/3d/js/features/multiplayer/worldclock.js").then(m => (m.config(true), true))`)); if (!(await both(P => P.until(`["title", "playing"].includes(ctx.state) && ctx.worldClock.flags && ctx.worldClock.flags.moonjars === 2`, "the relay says yes to both", 90000))).every(Boolean)) return;
      const on = P => P.L(`import("/3d/js/features/space/moon/jar-net.js").then(m => m.switchOn())`), notes = P => P.L(`import("/3d/js/features/whatsnew/notes.js").then(m => m.NOTES.filter(n => /jar.*other player|other player.*jar/i.test(n.title + " " + n.text)).map(n => !!n.web))`);
      t.check("this page is the app, the other one isn't", await B.game(`ctx.native.active`) === true && await A.game(`!(ctx.native && ctx.native.active)`)); t.check("on for the website, off for the app", await on(A) === true && await on(B) === false);
      const nn = await notes(B); t.check("the What's-new line about it is for the website only", nn.length === 1 && nn[0] === true, JSON.stringify(nn));
      t.check("a copy of the game from before (it knows only 1) stays off, whatever it runs in", await A.game(`ctx.worldClock.flags.moonjars !== 1`));
      await A.game(`ctx.accounts.setName("KugelFan18")`); await B.game(`ctx.accounts.setName("Pickle42")`); await both(P => P.until(`ctx.accounts.on && !!ctx.accounts.name`, "an account", 30000)); await both(P => P.game(`(L3.startRun({ mode: "cruise", quick: true, s: 10200 }), true)`)); await both(P => P.until(`ctx.state === "playing" && ctx.mpNet.MP.connected`, "online", 60000));
      if (!(await both(P => moonDrop(P, P === A ? { x: 9.6, z: 34, yaw: 0 } : { x: 3, z: 24, yaw: 3 }, DID))).every(Boolean)) return;
      await A.until(`!!${JD}.J.own && !!${JD}.J.net`, "the web page: an empty jar for her", 40000); await wait(4000); const jars = P => P.L(`__asked.filter(u => u.includes("/moon/jar/"))`), a = await jars(A), b = await jars(B);
      t.check("the web page asked the relay", a.some(u => u.endsWith("/look")), JSON.stringify(a)); t.check("the app asked it nothing about jars", b.length === 0, JSON.stringify(b)); t.check("… and it does talk to the relay about other things", await B.L(`__asked.length`) > 0);
      t.check("no empty jar in the app, nobody's jar either", await B.game(`!${JD}.J.own && !(${JD}.J.there && ${JD}.J.there.i)`), await B.game(`JSON.stringify([!!${JD}.J.own, !!${JD}.J.net])`));
      const N = `import("/3d/js/features/space/moon/jar-net.js").then(async m => [await m.look(), await m.leave({ k: "abcdefgh1234", th: 1, t: "Hello up there", x: -20, z: 40 }), await m.news(), await m.open(1)])`; t.check("asked by hand it doesn't either", JSON.stringify(await B.L(N)) === "[null,null,null,null]" && (await jars(B)).length === 0);
    } catch (e) { t.check("moonjarsapp threw", false, String(e && e.stack || e).slice(0, 700)); }
    finally { if (B) { t.check("no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
