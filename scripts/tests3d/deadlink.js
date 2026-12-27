// 📤 A LINK TO A GROUP THAT IS OVER (ci/bugs-together, 2026-12-25), on a phone, by finger, against the LOCAL relay: she's told so in words · "Play with a friend" → her own game (it was the old lobby with a
// "Pick a game" and a separate run, hearts and coins gone) and a link to send · the friend who opens THAT link stands beside her · "Try another code" → the letters · two friends with the same old link find each other.
const { startRelay, guestPage, setWallCap } = require("../lib/party3d.js");
const PORT = 31000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends,onegame,home&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 390, height: 844 }, LOW = { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), IN = `ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`;
const tap = async (P, sel) => { const b = await P.page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel); if (b) await P.page.mouse.click(b[0], b[1]); return !!b; };
module.exports = {
  name: "deadlink", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const pages = [];
    try {
      const gone = c => `${Q}&party=${c}&with=abcdefgh`, [B, C] = await Promise.all([guestPage(t, "B", save("Latke Legend"), gone("WXYZ"), VP, LOW), guestPage(t, "C", save("Babka Baron"), gone("ABCD"), VP, LOW)]); pages.push(B, C);
      const both = await Promise.all([B, C].map(P => P.until(`!!document.querySelector("#pt_hostinst")`, "nobody there: she's told", 60000))); if (!both.every(Boolean)) return;
      await B.L(`(() => { window.__toast = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.textContent) __toast.push(n.textContent); }).observe(document.body, { childList: true, subtree: true }); try { Object.defineProperty(navigator, "share", { value: undefined }); } catch (e) { } return 1; })()`);
      await tap(C, "#pt_retry"); t.check("another code: the letters come up", await C.until(`ctx.state === "title" && !ctx.party.active && !!document.querySelector(".pt-keys")`, "the letters", 15000));
      await tap(B, "#pt_hostinst"); t.check("her own game, in the world, not a lobby", await B.until(`${IN} && ctx.G.mode === "cruise"`, "out in the world", 60000), await B.game(`ctx.state + " " + ctx.G.mode`));
      t.check("…and the link to send is there", await B.until(`window.__toast.some(x => /Link copied|Share this link|Invite sent/.test(x))`, "a link", 20000)); const [code, uid] = await B.game(`[ctx.party.code, ctx.party.uid]`);
      const D = await guestPage(t, "D", save("Mitzvah Machine"), `${Q}&party=${code}&with=${uid}`, VP, LOW); pages.push(D); await D.until(`${IN} && !ctx.party.joining`, "in", 90000);
      t.check("whoever opens it is beside her", await D.until(`(() => { const r = ctx.party.remoteCar(${JSON.stringify(uid)}), p = ctx.foot.active ? ctx.foot.pos : ctx.car.pos; return !!r && r.shown && Math.hypot(r.x - p.x, r.z - p.z) < 40; })()`, "beside her", 60000));
      // two friends open the same old link: they waited for each other for good
      await Promise.all([C, D].map(P => P.game(`(ctx.party.leave(), ctx.party.join("HJKM"), 1)`))); const two = await Promise.all([C, D].map(P => P.until(`${IN} && ctx.party.players.length === 2`, "together", 60000)));
      t.check("two with the link of a group that's over: they have each other", two.every(Boolean)); t.check("…and one of them leads", (await Promise.all([C, D].map(P => P.game(`ctx.party.isHost`)))).filter(Boolean).length === 1);
    } catch (e) { t.check("deadlink threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const P of pages) { t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
