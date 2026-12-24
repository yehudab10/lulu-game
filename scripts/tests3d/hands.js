// 🙌 MANY HANDS, alone (features/hands, ci/manyhands): the minivan in the pothole. One ✋ when she stands beside it, none from across the street; her hands go on it; a real key press counts
// and early is worth less than on the beat; "Let go" lets go and her work stays; one person finishes it; the van is out, the woman thanks her, and it isn't there to do twice; Shabbos: nothing.
const { hostPage } = require("../lib/party3d.js"), K = require("../lib/hands.js"), H = K.H;
module.exports = {
  name: "hands", viewport: { width: 390, height: 844 }, query: K.Q("&mp=0"), save2d: K.SAVE("Shoulder"), save3d: K.SAVE3D,
  async run(t) {
    const A = hostPage(t), g = t.game; A.label = "A"; await K.town(A, false);
    const all = await g(`(() => { const D = ${H}, L = D.kerbs(), out = []; for (let k = 0; k < 40; k++) for (const o of D.now(k * D.TUNE.every + 5, "midwood")) out.push([o.key, o.m.id, Math.round(o.at.x), Math.round(o.at.z)]); return { n: L.length, out, again: JSON.stringify(out) === JSON.stringify([].concat(...Array.from({ length: 40 }, (_, k) => D.now(k * D.TUNE.every + 5, "midwood").map(o => [o.key, o.m.id, Math.round(o.at.x), Math.round(o.at.z)])))), late: D.now(D.TUNE.live + 5, "midwood").length }; })()`);
    t.check(`there's room at the kerbs (${all.n}), and what's on is the clock's`, all.n > 20 && all.out.length >= 40 && all.again && all.late === 0, JSON.stringify(all).slice(0, 300)); t.check("in more than one place", new Set(all.out.map(o => o[2] + "," + o[3])).size > 12);
    await K.force(A, "pothole"); await K.stand(A, 0, -9); if (!await K.up(A)) return; await t.frames(30);
    const label = () => g(`(() => { const s = ctx.foot.spots().filter(s => s.short === "HELP" && s.pos && s.pos()); return s.length ? s[0].label() : ""; })()`);
    t.check("from nine metres off nothing asks her", await label() === ""); await K.stand(A, 0, -3.1); await t.frames(5); t.check("beside it: one ✋", /VAN/.test(await label()), await label()); await t.shot("van");
    await g(`(window.__ev = [], 1)`); await t.L(`import("./js/core/ctx.js").then(m => { for (const k of ["hands:pull", "hands:done", "hands:off", "hands:moment"]) m.on(k, e => __ev.push([k, e.q, e.mine, e.n, e.why])); return true; })`);
    const id = await g(`[...${H}.THINGS.keys()][0]`); t.check("her hands are on it", await g(`ctx.hands.get("${id}").join()`)); await t.frames(30); t.check("and she's there", await g(`ctx.hands.busy === "${id}" && ctx.foot.debug.F.lulu.acting === "hands"`));
    await t.key("e"); await t.frames(3); const ev = await g(`JSON.stringify(__ev)`); t.check("a real press pulls", /hands:pull/.test(ev), ev); await K.play(A, 3); await t.until(`__lulu3d.ctx.hands.get("${id}").p > 0.25`, "it moves", 60000); await t.shot("push");
    { const h = `ctx.hands.get("${id}")`; await g(`(${h}._T.o.pace = () => 0, 1)`); await t.frames(3); const a = await g(`${h}.p`); await t.frames(70); const b = await g(`${h}.p`); await g(`(delete ${h}._T.o.pace, 1)`); await t.frames(70); t.check("hold still (pace 0): nothing moves, and then it goes on", b === a && await g(`${h}.p`) > b, JSON.stringify([a, b])); }
    const p0 = await g(`ctx.hands.get("${id}").p`); const btn = await g(`(() => { const b = document.querySelector(".mhands button"), r = b.getBoundingClientRect(); b.click(); return [r.width, r.height, r.left, r.right]; })()`); await t.frames(6);
    t.check("a finger can let go", btn[1] >= 38 && btn[2] >= 0 && btn[3] <= 390 && await g(`!ctx.hands.busy && ctx.foot.phase === "walk" && !document.querySelector(".mhands")`), JSON.stringify(btn)); t.check("and what she did stays done", await g(`ctx.hands.get("${id}").p`) >= p0);
    await g(`ctx.hands.get("${id}").join()`); await t.until(`__ev.some(e => e[0] === "hands:moment")`, "one person gets it out", 120000); await t.frames(50); await t.shot("out");
    const gap = await g(`(() => { const M = [...${H}.MO.up.values()][0], F = ctx.foot.debug.F.pos, c = Math.cos(M.h), s = Math.sin(M.h), dx = F.x - M.x, dz = F.z - M.z; return { her: +(dx * s + dz * c).toFixed(2), side: +(dx * c - dz * s).toFixed(2), van: +M.B.group.children[0].position.z.toFixed(2) }; })()`); t.check("the van rolled out ahead of her, she isn't in it", gap.van > 1.9 && gap.her < gap.van - 2.4, JSON.stringify(gap));
    t.check("it was her", await g(`__ev.some(e => e[0] === "hands:done" && e[2] === true && e[3] === 1)`), await g(`JSON.stringify(__ev.slice(-3))`)); t.check("nothing left to do there", await label() === "" && await g(`!document.querySelector(".mhands") && ctx.foot.phase === "walk"`));
    const key = await g(`[...${H}.MO.up.keys()][0]`); await g(`(${H}.clear("${key}"), 1)`); await t.frames(40); t.check("she comes back: it's still out", await g(`(() => { const M = ${H}.MO.up.get("${key}"); return !!M && M.done && !M.h$; })()`));
    // the room's note comes before the end itself (a loaded machine, a slow phone): with her hands in it she is THERE, not late; somebody who only walked by is late
    for (const [n, helps] of [[71, true], [72, false]]) {
      await K.force(A, "pothole", 40, n); await K.stand(A, 0, -3.1); await K.up(A); await t.frames(20); const k = await g(`[...${H}.MO.up.keys()][0]`), th = `ctx.hands.get("moment:${k}")`; if (helps) { await g(`${th}.join()`); await t.until(`__lulu3d.${th}.p > 0.25`, "she works at it", 60000); }
      await t.L(`import("./js/core/ctx.js").then(m => { window.__late = null; const off = m.on("hands:moment", e => { window.__late = { late: !!e.late, mine: !!e.mine }; }); m.emit("mp:note", { k: "x", d: { hd: "${k}" }, by: "other", until: 0, mine: false }); return true; })`); await t.frames(5); const e = await g(`__late`);
      t.check(helps ? "the note first, her hands on it: she was there" : "the note first, she never touched it: it was done before her", helps ? e && !e.late && e.mine : e && e.late && !e.mine, JSON.stringify(e)); await t.frames(60); await g(`(${H}.clear("${k}"), 1)`);
    }
    await g(`(${H}.MO.force = { rest: true }, 1)`); await t.frames(60); t.check("Shabbos: nobody needs a push", await g(`${H}.MO.up.size === 0 && ${H}.now().length === 0`));
    t.check("Dina's mode has none of it", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.hands.on; ctx.G.mode = m; return !r; })()`));
  },
};
