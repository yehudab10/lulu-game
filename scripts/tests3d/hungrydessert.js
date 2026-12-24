// 🍽️ SECONDS, the truth (features/hungry/dessert.js): she takes the whole dessert from somebody who remembers her badly, both lose, and the other chute
// ends at a table: course 412 and the slides. She lifts the dome, everybody gets their coat, and is somewhere, and glad. Also: leaving in the middle of
// evening two keeps it; three soufflés; going without him.
const H = require("../lib/hungry.js");
module.exports = Object.assign(H.setup("hungrydessert"), {
  async run(t) {
    const { g, D, HG, RT, B, W, until, stage, out, Z2 } = await H.start(t), gone = Z2.concat([{ id: "tamar", how: "trap", at: "spoon" }]);
    await g(`(${D}.S.ch = 1, ${D}.S.paid = 1, true)`); await stage("forks", { gone, two: 1, trust: { malka: -3 } }, { fork: "take", lift: 1 }); if (!await until(`(${W}ctx.hungry.cur || {}).step === "truth"`, "the other chute", 90000)) return; const F = await g(`ctx.hungry.cur.forks`); t.check("both took it, both lost it", !F.she && !F.they && F.out.includes("lulu"), JSON.stringify(F));
    const c0 = await g(`L3.wallet.coins`); await t.frames(20); const y = await g(`${RT}.lulu.obj.position.y`); if (!await until(`!${W}ctx.hungry.cur`, "dessert is served", 120000)) return; await out(); t.check("she was up there, behind the glass", y > 2 || y < -1, String(y)); t.check("what's collected in a bib", await g(`L3.wallet.coins`) === c0 + 900, String(await g(`L3.wallet.coins`) - c0)); t.check("the story has its end", await g(`ctx.hungry.end`) === "dessert" && await g(`${D}.S.last.how`) === "dessert");
    const P = await g(`ctx.gone.all("hungry").map(e => [e.id, e.place, (e.first || []).length])`); t.check("everybody is out at once, each somewhere with something to say; Nochum is asleep in his own bed", P.length === 10 && !P.some(e => e[1] === "seconds") && P.every(e => e[2] > 0) && !P.some(e => /nochum/.test(e[0])), JSON.stringify(P));
    // ── she leaves in the middle: the evening is kept where it broke off ──
    await g(`(L3.wallet.add(500), ${D}.S.ch = 1, true)`); await stage("carry", { gone, two: 1, trust: { rivka: 2 } }, null); await until(`${W}${B}.phase === "carry" && !!${W}${B}.start`, "the start line", 60000); const c1 = await g(`L3.wallet.coins`); await g(`(${RT}.askLeave(), true)`); await until(`!${W}ctx.hungry.cur`, "the coat", 30000); await out(); t.check("a coat, and it's kept", await g(`L3.wallet.coins`) === c1 - 150 && await g(`${D}.S.keep && ${D}.S.keep.at`) === "carry", JSON.stringify(await g(`${D}.S.keep`)));
    // ── over the line by herself ──
    await stage("carry", { gone, two: 1 }, { carry: 0, walk: "steer" }); await until(`(${W}ctx.hungry.cur || {}).step === "forks"`, "without him", 90000); t.check("whoever she left is excused", await g(`ctx.hungry.cur.gone.slice(-1)[0].id`) === "nochum", JSON.stringify(await g(`ctx.hungry.cur.carry`))); await g(`(${D}.S.cur = null, ${RT}.leave(), true)`); await out();
    // ── straight through them ──
    await stage("carry", { gone, two: 1 }, { carry: 1, walk: "clumsy", lift: 1 }); await until(`(${W}ctx.hungry.cur || {}).step === "truth"`, "three soufflés", 90000); t.check("three is enough", (await g(`ctx.hungry.cur.carry`)).fell >= 3 && (await g(`ctx.hungry.cur.carry`)).out === "lulu", JSON.stringify(await g(`ctx.hungry.cur.carry`))); await g(`(${D}.S.cur = null, ${RT} && ${RT}.leave(), true)`); await out(); t.check("nothing threw", !await g(`${D}.err()`), String(await g(`${D}.err()`)));
  },
});
