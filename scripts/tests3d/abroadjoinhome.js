// ✈️👯 …AND FROM HOME (ci/il-office): a code from a friend who is in Israel, typed in America. There's no jump across an ocean: she's told so in one line, she isn't left in a
// group of nobody, she stays where she is, and her friend's group is untouched. (The friends list says it before she even goes: features/friends › overseas.)
const F = require("../lib/doorfriends.js"), S = F.S, PORT = 34000 + ((process.pid + 11) % 20000), base = `&enable=${S.ENABLE}&randomCalls=0&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, QA = base + "&abroad=il&town=jerusalem";
module.exports = {
  name: "abroadjoinhome", viewport: { width: 640, height: 360 }, hasTouch: true, query: QA, save2d: Object.assign({}, F.SAVE, { mpName: "Kugel Kid" }), save3d: F.S3,
  run: t => F.run(t, PORT, base + "&abroad=1", async (A, B) => {
    await A.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await A.until(`ctx.town.active && ctx.state === "footRun" && ctx.foot.phase === "walk"`, "A: on Yaffo", 150000)) return; await B.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await B.until(`ctx.state === "playing" || ctx.state === "footRun"`, "B: at home", 150000)) return; await B.game(S.CALM);
    const h = await F.host(t, A); if (!h) return; const at = `(() => { const p = ctx.foot.active ? ctx.foot.pos : ctx.car.pos; return [p.x, p.z]; })()`, was = await B.game(at);
    await B.game(`(window.__said = "", new MutationObserver(() => { const m = document.body.textContent.match(/Nobody with that code is around here[^!]*?first\\./); if (m) window.__said = m[0]; }).observe(document.body, { childList: true, subtree: true, characterData: true }), ctx.party.join(${JSON.stringify(h.code)}, { with: ${JSON.stringify(h.uid)} }), true)`);
    t.check("she's out of the empty group by herself", await B.until(`ctx.party.connected`, "B: connected", 20000) && await B.until(`!ctx.group.active && !ctx.party.active`, "B: on her own again", 45000)); await B.frames(20);
    t.check("and told why, in one line", /Israel, fly there first/.test(await B.game(`window.__said`)), await B.game(`window.__said`)); const now = await B.game(at); t.check("she's still where she was, in America", Math.hypot(now[0] - was[0], now[1] - was[1]) < 60 && await B.game(`!ctx.region.abroad && (ctx.state === "playing" || ctx.state === "footRun")`), JSON.stringify([was, now])); t.check("A's group is as it was", await A.game(`ctx.party.connected && ctx.party.players.length === 1`));
  }),
};
