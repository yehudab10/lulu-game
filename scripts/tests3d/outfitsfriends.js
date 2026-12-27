// 👯 FRIENDS SEE HER TRY IT ON (ci/outfits): three in one group on the LOCAL relay (outfitsmp.js: strangers). The host tries a gown on in the shop: both friends in there see her in it and turn, the state is the one the
// group sends anyway (setX "ot"); she keeps nothing and they see her own again; a friend whose page shows the older Lulu sees the new cuts too; at the wheel her clothes are the ones she bought.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 33000 + ((process.pid + 41) % 20000), URL = `ws://127.0.0.1:${PORT}`, Q0 = `&enable=party,foot,town,atmos,openworld,interiors,together,clothes,shops&mpurl=${encodeURIComponent(URL)}`, sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = {
  name: "outfitsfriends", fast: "real", viewport: { width: 640, height: 360 }, query: Q0 + "&newlulu=1", save2d: { totalCoins: 900, mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(5 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("outfitsfriends threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
/** her in a friend's copy of the shop: the shapes on her, whichever Lulu she is there */
const SEES = `(() => { const r = window.__interiors && __interiors.room, q = (r && r.others || [])[0]; if (!q) return { parts: [], n: 0 }; const o = q.p.obj, d = o.userData.doll || (o.userData.cuts && o.userData.cuts.m.visible && o.userData.cuts.d); return { parts: d && d.look ? d.look.parts.map(p => p[0]) : [], older: !o.userData.doll, n: r.others.length }; })()`;
async function body(t, pages) {
  const H = hostPage(t); await H.game(`L3.startRun({ mode: "cruise", quick: true })`); await H.until(`["playing", "footRun"].includes(__lulu3d.state)`, "her run starts", 120000); await H.game(`(ctx.party.hostRoam(), true)`);
  if (!await H.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  const code = await H.game(`ctx.party.code`), hu = await H.game(`ctx.party.uid`), join = `&party=${code}&with=${hu}`;
  const [A, B] = await Promise.all([guestPage(t, "new", { totalCoins: 50, mpName: "Latke Legend" }, Q0 + "&newlulu=1" + join), guestPage(t, "older", { totalCoins: 50, mpName: "Old Phone" }, Q0 + "&newlulu=0" + join)]); pages.push(A, B);
  for (const P of [A, B]) if (!await P.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing" && !ctx.party.joining`, `${P.label}: in the group`, 240000)) return;
  for (const P of [H, A, B]) await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.clothes.enterAs("jfk", { exit: () => L3.setState("playing") }), true)`);
  for (const P of [H, A, B]) if (!await P.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, `${P.label}: in the shop`, 90000)) return;
  // (each friend's copy has the other two in it: hers is the one who isn't the other friend: only the host changes here)
  const has = s => `(() => { const r = __interiors.room; return (r.others || []).some(q => { const o = q.p.obj, d = o.userData.doll || (o.userData.cuts && o.userData.cuts.m.visible && o.userData.cuts.d); return !!(d && d.look && d.look.parts.some(p => p[0] === "${s}")); }); })()`;
  for (const P of [A, B]) if (!await P.until(`(__interiors.room.others || []).length === 2`, `${P.label}: sees both in the shop`, 60000)) return;
  await H.game(`(() => { const rt = __interiors.room, D = ctx.clothes.debug.shop, o = rt.lulu.obj.position; rt.use({ id: "test", x: o.x, z: o.z + 1, action: () => D.tryOn(rt, [ctx.clothes.pieces.find(p => p.id === "jg_gown")]) }); return true; })()`); if (!await H.until(`__lulu3d.ctx.dialogOpen`, "in front of the mirror", 60000)) return;
  for (const P of [A, B]) t.check(`${P.label}: a friend sees her in the gown while she's trying it on`, await P.until(has("gown"), `${P.label}: the gown`, 40000), JSON.stringify(await P.game(SEES)));
  t.check("…on the older Lulu it hangs on her own bones", await B.game(`(__interiors.room.others || []).every(q => !q.p.obj.userData.doll)`));
  await sleep(1500); for (let i = 0; i < 3 && await H.game(`ctx.dialogOpen`); i++) { await H.L(`(() => { const b = [...document.querySelectorAll("#dialog button")].find(b => /Take it off/.test(b.textContent)); if (b) b.click(); return true; })()`); await sleep(500); }
  for (const P of [A, B]) t.check(`${P.label}: …and in her own again when it's back on the hanger`, await P.until(`!${has("gown")}`, `${P.label}: her own`, 40000));
  t.check("she paid nothing and owns nothing new", await H.game(`ctx.clothes.owned.length === 0`));
  // what she wears for good, at the wheel: the friends' copy of her car
  await H.game(`(ctx.clothes.debug.S.owned.push("mj_tee", "mj_overalls"), ctx.clothes.wear({ top: "mj_tee", skirt: "mj_overalls" }), true)`); for (const P of [H, A, B]) await P.game(`(__interiors.room.leave(), true)`); for (const P of [H, A, B]) await P.until(`__lulu3d.state !== "interior"`, `${P.label}: out`, 60000);
  const car = await A.until(`(() => { const rc = ctx.party.remoteCar("${hu}"), W = ctx.lulu.inCar; if (!rc || !rc.v || !W) return false; const ot = (ctx.party.peer("${hu}").x || {}).ot || ""; return ctx.clothes.decode(ot).skirt === "mj_overalls" && W.debug().made > 0; })()`, "her car", 60000); t.check("new: at the wheel she sits in what she bought", car, JSON.stringify(await A.game(`(() => { const rc = ctx.party.remoteCar("${hu}"), p = ctx.party.peer("${hu}") || {}; return { ...(ctx.lulu.inCar ? ctx.lulu.inCar.debug() : {}), car: !!rc, shown: rc && rc.shown, wears: rc && rc.v && rc.v.outfit, key: rc && rc.v && rc.v.wearKey, sent: (p.x || {}).ot, ph: p.ph, st: p.st, me: ctx.state }; })()`)));
}
