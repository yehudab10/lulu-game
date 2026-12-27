// 🛸👭 Two players at the Luftmensch's places, on the LOCAL relay: at Getzel's field one sees the other go up, the clock is only the flyer's; at the launch evening each has her own: one flies and
// buys, the other sees her up there, pays nothing, owns nothing, and still has her evening.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null; const PORT = 27000 + ((process.pid + 143) % 20000), URL = `ws://127.0.0.1:${PORT}`, S = "ctx.mp._debug", Q = `&enable=multiplayer,roadster,dealers,foot,play,moves,world,law,cars,garage,places,carcare,atmos&mpurl=${encodeURIComponent(URL)}`;
const SAVE2 = (name, luft) => ({ totalCoins: 400000, ownedSkins: luft ? ["pink", "tushla_luft"] : ["pink"], selectedSkin: luft ? "tushla_luft" : "pink", mpName: name }), SAVE3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "roadstertogether", viewport: { width: 844, height: 390 }, query: Q, save2d: SAVE2("Stands Below"), save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(6 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("roadstertogether threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } relay.kill(); }
  },
};
const FD = "ctx.roadster.debug.field", EV = "ctx.roadster.debug.evening", inG = c => c.replace(/\bctx\b/g, "__lulu3d.ctx"), coins = P => P.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
const JETS = `(() => { let y = null; ctx.scene.traverse(o => { if (o.name === "Luft_jet" && o.visible && o.parent && !ctx.car.model.getObjectById(o.id)) y = o.parent.position.y; }); return y; })()`;
async function road(P, s, d) {
  await P.game(`(${EV}.V.force.hour = 12, L3.startRun({ mode: "cruise", quick: true, s: ${s} }), true)`); await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 40000);
  await P.game(`(() => { if (ctx.foot.active) ctx.foot.drive({ own: true, x: 0, z: 0, h: 0 }); const p = ctx.world.highway.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.law.hold(3600); ctx.traffic.clear(); ctx.traffic.config.enabled = false; ctx.G.invT = 9999; return true; })()`); await P.until(`__lulu3d.state === "playing"`, "driving", 20000);
}
const talk = async (P, res, done) => { for (let i = 0; i < 60; i++) { if (await P.game(done)) return true; const r = await P.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return "none"; if (!m.isChoiceOpen()) { m.dialogFastForward(); return "line"; } return [...document.querySelectorAll("button.opt")].map(b => b.dataset.label).join("|"); })`); if (r !== "none" && r !== "line") { const l = r.split("|"); let k = -1; for (const re of res) { k = l.findIndex(x => re.test(x)); if (k >= 0) break; } await P.L(`(() => { const b = document.querySelectorAll("button.opt")[${k < 0 ? l.length - 1 : k}]; if (b) { b.style.visibility = "visible"; b.click(); } return true; })()`); } await P.frames(4); } return false; };
const HANG = y => `(window.__up = setInterval(() => { const c = __lulu3d.ctx, F = c.roadster.debug.fly, J = c.play.jump; if (c.state !== "playing") return; F.F.T.air = 1; if (!J.pilot) F.lift(); else { J.y = Math.max(J.y, ${y}); J.vy = Math.max(J.vy, 0.5); J.vx = J.vz = 0; } }, 15), true)`;
async function body(t, pages) {
  const A = hostPage(t); A.game = t.game; const B = await guestPage(t, "B", SAVE2("Goes Up", true), Q, undefined, SAVE3); pages.push(B); await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  // the field
  await road(A, 10230 - 112, 30); await road(B, 10230 - 100, 26); await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online"); if (!t.check("A sees B at the field", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000))) return;
  t.check("the field stands for both", await A.game(`!!${FD}.B.g`) && await B.game(`!!${FD}.B.g`)); await B.game(`(${FD}.go(), true)`); await B.game(HANG(3.5)); t.check("she goes up there on the other screen too", await A.until(`(${inG(JETS)}) > 1.5`, "up", 30000)); await t.shot("field");
  t.check("the clock is only hers", await B.game(`${FD}.R.on`) && !await A.game(`${FD}.R.on`)); await B.game(`(clearInterval(window.__up), ${FD}.stop(), true)`); await B.until(`!__lulu3d.ctx.play.jump.pilot`, "down", 20000);
  // the evening: B doesn't own one now
  await B.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.ownedSkins = ["pink"]; s.selectedSkin = "pink"; }), true))`); await B.L(`import("./js/features/garage/data.js").then(m => (m.syncInv(), __lulu3d.ctx.car.setSkin("pink"), true))`);
  await road(A, 806, -13); await road(B, 794, -13); for (const P of [A, B]) { await P.until(`__lulu3d.ctx.dealers.debug.ev.E.at`, "Tushla", 40000); await P.game(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), ${EV}.V.force.hour = 21, true)`); } for (const P of [A, B]) t.check(`${P === A ? "A" : "B"} has an evening`, await P.until(`__lulu3d.state === "footRun" && __lulu3d.${EV}.V.who.size >= 5`, "crowd", 30000));
  const a0 = await coins(A), b0 = await coins(B); await B.game(`(window.__d = ${EV}.doorman(), true)`); await B.frames(6); await talk(B, [/too much/], `${EV}.V.in && !${EV}.V.busy`); await B.game(`(window.__z = ${EV}.zev(), true)`); await B.frames(6); await talk(B, [/I have a will/], `!!${EV}.V.show`); await B.until(`__lulu3d.state === "playing"`, "at the wheel", 20000);
  await B.game(`(() => { const p = ctx.world.highway.point(778, 3.4, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = 778; return true; })()`); await B.game(HANG(4)); t.check("A sees her up there, with no carts of her own in the road", await A.until(`(${inG(JETS)}) > 1.5`, "up", 30000) && await A.game(`!${EV}.V.row && !${EV}.V.show`)); await t.shot("evening"); await B.game(`(clearInterval(window.__up), true)`); await B.until(`!__lulu3d.ctx.play.jump.pilot`, "down", 20000);
  await B.game(`(${EV}.V.force.limits = [120000, 118000, 112000], ${EV}.over("ok"), true)`); await B.until(`__lulu3d.state === "footRun" && __lulu3d.${EV}.V.busy`, "back", 30000); await talk(B, [/^1[2-9]0,000$/], `ctx.roadster.mine && !${EV}.V.busy`); const paid = b0 - await coins(B);
  t.check(`one sale: ${paid} for B, once`, await B.game(`ctx.roadster.mine`) && paid >= 122000 && paid <= 142500, String(paid)); t.check("A paid nothing, owns nothing, and still has her evening", await coins(A) === a0 && await A.game(`!ctx.roadster.mine && ${EV}.tonight() && ${EV}.V.who.size >= 5 && ctx.state === "footRun"`), `${a0} → ${await coins(A)}`);
}
