// 🧹🕯️ THE DARK ROUND'S STREET, OVER AND OVER: Mr. Swain with his dome, the client on her corner, the umbrella table, Tunkel's door + Mrs. Zilberquit, Mr. Grubman + his
// tenant, Mr. Presser's cart, the chair and the couch. She walks up to each of them and goes away again, round after round: nothing they wear, carry or stand at piles up.
const probe = require("../lib/leakprobe.js"), K0 = require("../lib/vanish.js"), B = K0.base("midwood");
const ALL = "town,foot,homes,phone,pins,gone,vanish,interiors,atmos,perks,insure,estate,latelulu,hungry,evil,drlulu,missing,kugel,oneinch,weave,computer,phonestore,community,react,storefronts,realestate,hands,corporate,seasons,shabbos";
const ROUNDS = +(process.env.DARKSTREET_ROUNDS || 8);
module.exports = Object.assign(B, { name: "darkstreet", minutes: 6, query: `&enable=${ALL}&randomCalls=0&evil=1`, save2d: Object.assign({}, B.save2d, { totalCoins: 60000 }),
  async run(t) {
    const K = K0.kit(t, "midwood"), g = t.game; await K.boot(); const P = await probe(t);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-17T11:00"), 1))`); await t.L(`import("./js/features/weave/data.js").then(m => { window.__who = m.WHO; return 1; })`);
    await g(`(ctx.vanish.debug.Street.send("hum", 0), ctx.weave.debug.S.told.pressed = 1, true)`);
    const local = p => `(() => { const l = ${p}; return ctx.town.plan.world(l.x, l.z); })()`, who = k => `(() => { const l = __who.${k}.at.local; return ctx.town.plan.world(l[0], l[1] + 1.8); })()`, W = "ctx.weave.debug.X", O = "ctx.oneinch.debug.Street";
    const SPOTS = [["Mr. Swain", `(() => { const s = ctx.town.spot("pizza"); return { x: s.x + (s.nx || 0) * 4, z: s.z + (s.nz || 0) * 4 }; })()`, `ctx.hungry.debug.street.p`], ["the client", local(`ctx.vanish.debug.CORNERS[0]`), `ctx.vanish.debug.Street.A.p`],
      ["the table", local(`ctx.gone.place("mw-table")`), `(ctx.gone.debug.V.up["mw-table"] || { folk: [] }).folk.length`], ["Mrs. Zilberquit", `ctx.kugel.debug.Street.at(1, 3)`, `ctx.kugel.debug.Street.V.zil`],
      ["Mr. Grubman", `${O}.at(ctx.oneinch.debug.rec(), 0, 3)`, `${O}.V.him && ${O}.V.ten`], ["Mr. Presser's cart", who("presser"), `${W}.cart`], ["the chair", who("spatz"), `${W}.props.spatz`], ["the couch", who("tova"), `${W}.props.tova`]];
    const away = () => g(`(() => { const p = ctx.town.plan.world(300, 300); ctx.foot.debug.F.pos.set(p.x, 0, p.z); return true; })()`), seen = {}; let first = null, last = null;
    for (let i = 1; i <= ROUNDS; i++) {
      for (const [n, at, up] of SPOTS) { await g(`(() => { const p = ${at}; ctx.foot.debug.F.pos.set(p.x, 0, p.z); ctx.foot.debug.F.lulu.obj.position.set(p.x, 0, p.z); return true; })()`); let ok = false; for (let j = 0; j < 40 && !(ok = await g(`!!(${up})`)); j++) await t.frames(10); await t.frames(20); if (ok) seen[n] = (seen[n] || 0) + 1; }
      await away(); await t.frames(60); last = await P.snap(); if (i === 2) first = last; console.log(`   round ${i}: ` + P.line(last));
    }
    t.check(`all of them stood there every time`, SPOTS.every(([n]) => seen[n] === ROUNDS), JSON.stringify(seen));
    probe.judge(t, last, `after ${ROUNDS} rounds`); probe.flat(t, first, last, `rounds 2 → ${ROUNDS}`);
    if (process.env.DARKSTREET_ALL) { const m = new Map(first.geo.rows.map(r => [r.slice(1, 4).join("|"), r[0]])); console.log(last.geo.rows.map(r => [r[0] - (m.get(r.slice(1, 4).join("|")) || 0), r]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 25).map(x => `   +${x[0]} ${x[1][1]} ${x[1][2]} ← ${x[1][3].slice(0, 160)}`).join("\n")); const s = new Map(Object.entries(first.geo.inScene)); console.log("in scene:\n" + Object.entries(last.geo.inScene).map(([k, n]) => [n - (s.get(k) || 0), k]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 15).map(x => `   +${x[0]} ${x[1].slice(0, 200)}`).join("\n")); console.log("kept", JSON.stringify(first.geo.kept), JSON.stringify(last.geo.kept)); }
  } });
