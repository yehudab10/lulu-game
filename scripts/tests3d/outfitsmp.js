// 👯 OTHERS SEE HER TRY IT ON (ci/outfits; the owner, 2026-12-27: "make other players see other players outfits when they try it on"): three pages on the LOCAL relay (never production). A and B are strangers on the
// shared road, C stands in another town's shop. A tries a whole outfit on in Avenue J'adore: B sees her turn and have it on, before anything is bought; she steps out and shows it; she puts it back and B sees her own
// clothes; C sees nothing of it; she buys it, and out in the world B still sees it. Then what a page from before this version makes of the same words on the wire. (Friends in a group: outfitsfriends.js.)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 32000 + ((process.pid + 29) % 20000), URL = `ws://127.0.0.1:${PORT}`, Q = `&enable=multiplayer,interiors,foot,together,party,atmos,town,clothes,shops&newlulu=1&mpurl=${encodeURIComponent(URL)}`;
const RT = `import("./js/features/interiors/engine.js").then(m => m.current())`, sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = {
  name: "outfitsmp", fast: "real", viewport: { width: 640, height: 360 }, query: Q, save2d: { totalCoins: 5000, mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("outfitsmp threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
const up = `["playing", "footRun"].includes(__lulu3d.state) && ctx.mp._debug.connected`;
/** what B's own copy of the shop has on the other player in it */
const SEES = `(() => { const r = window.__interiors && __interiors.room, l = r && r.others || []; return l.map(q => { const o = q.p.obj, d = o.userData.doll; return { parts: d && d.look ? d.look.parts.map(p => p[0]) : [], ry: +o.rotation.y.toFixed(2), x: +o.position.x.toFixed(1), z: +o.position.z.toFixed(1) }; }); })()`;
async function body(t, pages) {
  const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`);
  const [B, C] = await Promise.all([guestPage(t, "B", { totalCoins: 50, mpName: "Latke Legend" }, Q), guestPage(t, "C", { totalCoins: 50, mpName: "Far Away" }, Q)]); pages.push(B, C);
  for (const P of [B, C]) { await P.until(`__lulu3d && __lulu3d.state === "title"`, `${P.label} boots`, 120000); await P.game(`L3.startRun({ mode: "cruise", quick: true })`); }
  for (const P of [A, B, C]) if (!await P.until(up, `${P.label}: online`, 120000)) return;
  const enter = (P, id) => P.game(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), ctx.clothes.enterAs("${id}", { exit: () => L3.setState("playing") }), true)`);
  await enter(A, "midwood"); await enter(B, "midwood"); await enter(C, "lakewood");
  for (const P of [A, B, C]) if (!await P.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, `${P.label}: in the shop`, 90000)) return;
  if (!await B.until(`(${SEES}).length === 1`, "B sees her in the shop", 60000)) return;
  const before = (await B.game(SEES))[0]; t.check("B sees her in her own clothes", before.parts.includes("blouse") && before.parts.includes("aline"), before.parts.join());
  // she tries a whole outfit on
  await A.game(`(() => { const rt = __interiors.room, D = ctx.clothes.debug.shop, o = rt.lulu.obj.position; window.__asked = 0; rt.use({ id: "test", x: o.x, z: o.z + 1, action: () => D.tryOn(rt, D.looksOf("midwood").find(l => l.id === "campus").pieces.map(id => ctx.clothes.pieces.find(p => p.id === id))) }); return true; })()`);
  await B.L(`(() => { window.__turn = []; const f = () => { try { const q = (${SEES})[0]; if (q) window.__turn.push(q.ry); } catch (e) { /* between rooms */ } if (window.__turn) requestAnimationFrame(f); }; f(); return true; })()`);
  if (!await A.until(`__lulu3d.ctx.dialogOpen`, "A: in front of the mirror", 60000)) return;
  const t0 = Date.now(), got = await B.until(`((${SEES})[0] || { parts: [] }).parts.includes("kilt")`, "B sees her in it", 30000), ms = Date.now() - t0;
  const on = (await B.game(SEES))[0]; t.check(`B sees her in all of it while she's only trying it on (${ms} ms after her own screen)`, got && ["hoodie", "kilt", "leggings", "platforms", "tote"].every(s => on.parts.includes(s)), on.parts.join());
  const ry = await B.L(`(() => { const l = window.__turn; window.__turn = null; let a = 0; for (let i = 1; i < l.length; i++) { const d = Math.atan2(Math.sin(l[i] - l[i - 1]), Math.cos(l[i] - l[i - 1])); a += Math.abs(d); } return +a.toFixed(1); })()`); t.check("…and turn round in it", ry > 5, `${ry} rad`);
  t.check("…nothing is bought or saved by it", await A.game(`ctx.clothes.owned.length === 0 && JSON.stringify(ctx.clothes.current()) === "{}"`)); await t.shot("mine");
  await sleep(600); const words = await A.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent).join(" | ")`); t.check("with somebody there she may step out and show it", /Step out/.test(words), words);
  await A.L(`(() => { [...document.querySelectorAll("#dialog button")].find(b => /Step out/.test(b.textContent)).click(); return true; })()`); if (!await B.until(`((${SEES})[0] || { z: -9 }).z > 0.2`, "B: she comes out from behind the curtain", 40000)) { /* said */ }
  const shown = (await B.game(SEES))[0]; t.check("…in it still", shown && shown.parts.includes("kilt"), JSON.stringify(shown)); try { await B.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "3d-outfitsmp-B.png") }); } catch (e) { /* a picture */ }
  const c = await C.game(`({ others: (__interiors.room.others || []).length })`); t.check("somebody in another town's shop sees nobody", c.others === 0, JSON.stringify(c));
  // she puts it back
  await A.until(`__lulu3d.ctx.dialogOpen`, "A: asked again", 40000); await sleep(1500); for (let i = 0; i < 3 && await A.game(`ctx.dialogOpen`); i++) { await A.L(`(() => { const b = [...document.querySelectorAll("#dialog button")].find(b => /Take it off/.test(b.textContent)); if (b) b.click(); return true; })()`); await sleep(500); }
  const back = await B.until(`((${SEES})[0] || { parts: [] }).parts.includes("aline")`, "B: her own clothes again", 40000), b2 = (await B.game(SEES))[0]; t.check("she puts it back: B sees her own clothes again", back && b2.parts.includes("blouse") && !b2.parts.includes("kilt"), JSON.stringify(b2));
  // …walks out in the middle of the next one
  await A.until(`!__interiors.room.busy && !__interiors.room.mode`, "A: free", 40000);
  await A.game(`(() => { const rt = __interiors.room; ctx.clothes.debug.S.owned.push("mj_tee", "mj_jeans"); ctx.clothes.wear({ top: "mj_tee", skirt: "mj_jeans" }); return true; })()`); const kept = await B.until(`((${SEES})[0] || { parts: [] }).parts.includes("jeans")`, "B: bought and worn", 30000); t.check("what she really wears shows too", kept);
  await A.game(`(__interiors.room.leave(), true)`); await B.game(`(__interiors.room.leave(), true)`); for (const P of [A, B]) await P.until(`__lulu3d.state !== "interior"`, `${P.label}: out`, 60000);
  const wire = await B.until(`Object.values(ctx.mp._debug.peers || {}).some(p => p.ot && ctx.clothes.decode(p.ot).skirt === "mj_jeans")`, "B: on the road her outfit is still hers", 40000); t.check("out on the shared road the same clothes are sent", wire);
  // what a page from before this version draws from the same words
  const old = await A.L(`Promise.all([import("./js/features/clothes/data.js"), import("./js/features/clothes/wear.js")]).then(([D, W]) => { const s = W.encode({ top: "mj_tee", skirt: "mj_jeans", shoes: "mj_boots" }), known = new Map(D.PIECES.filter(p => !p.n).map(p => [p.id, p.slot])), o = {}; ["top", "skirt", "tights", "shoes", "outer", "acc"].forEach((k, i) => { const id = s.split(",")[i]; if (known.get(id) === k) o[k] = id; }); return { s, o }; })`);
  t.check("a page from before this version draws a white blouse, a dark skirt and shoes for a tee, jeans and boots", old.o.top === "lk_blouse" && old.o.skirt === "mw_satin" && old.o.shoes === "lk_shoes", JSON.stringify(old));
}
