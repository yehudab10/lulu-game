// 🕯️🔁 THE DARK ROUND TOGETHER, all of it switched on, by the REAL calendar and through a REAL reload (each story's own test uses its own switch for both).
//   A weekday in Midwood: Mr. Swain, the client on her corner and the umbrella table are there. Shabbos morning: every story knows it, nobody stands anywhere, no coin moves.
//   Then every story is put in its middle, the page is loaded again, and each is where it was: nothing lost, nothing started over, nothing paid.
const { kit } = require("../lib/iltrouble.js"), K0 = require("../lib/vanish.js");
const B = K0.base("midwood");
const ALL = "town,foot,homes,phone,pins,gone,vanish,interiors,atmos,perks,insure,estate,latelulu,hungry,evil,drlulu,missing,kugel,oneinch,weave,computer,apps,phonestore,community,connect,react,storefronts,realestate,hands,buzz,corporate,bossnap,seasons,shabbos,coney,yacht";
module.exports = Object.assign(B, {
  name: "darkround", minutes: 5, query: `&enable=${ALL}&randomCalls=0&evil=1`, save2d: Object.assign({}, B.save2d, { totalCoins: 60000 }),
  async run(t) {
    const K = K0.kit(t, "midwood"), g = t.game, J = JSON.stringify, W = "__lulu3d.ctx.", date = d => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${d ? `"${d}"` : "null"}), 1))`);
    const send = () => g(`(ctx.vanish.debug.S.job || ctx.vanish.debug.S.offer || ctx.vanish.debug.Street.send("hum"), ctx.vanish.debug.S.offer ? "offer" : ctx.vanish.debug.S.job ? "job" : "none")`);
    // who works, and whether each is standing there (Mr. Swain · the client · the umbrella table · what the stories say)
    const WHO = `({ swain: !!ctx.hungry.debug.street.p, client: !!(ctx.vanish.debug.Street.A && ctx.vanish.debug.Street.A.p), table: !!((ctx.gone.debug.V.up["mw-table"] || { folk: [] }).folk.length), coins: L3.wallet.coins })`;
    const HOLY = `Promise.all(["hungry/state", "vanish/state", "missing/state", "weave/state", "insure/index", "latelulu/index", "evil/state", "kugel/state", "oneinch/state"].map(f => import("./js/features/" + f + ".js").then(m => [f.split("/")[0], (m.holy || m.rest)()]))).then(Object.fromEntries)`;
    const at = { swain: `(() => { const s = ctx.town.spot("pizza"); return { x: s.x + (s.nx || 0) * 4, z: s.z + (s.nz || 0) * 4, world: 1 }; })()`, table: `ctx.gone.place("mw-table")`, client: `ctx.vanish.debug.CORNERS[(ctx.vanish.debug.S.offer || ctx.vanish.debug.S.job || {}).corner | 0]` };
    const put = p => (p.world ? g(`(ctx.foot.debug.F.pos.set(${p.x}, 0, ${p.z}), ctx.foot.debug.F.lulu.obj.position.set(${p.x}, 0, ${p.z}), ctx.cam.snap(), true)`) : K.put(p.x + Math.sin(p.h || 0) * 3, p.z + Math.cos(p.h || 0) * 3, (p.h || 0) + Math.PI, 4));
    const look = async (k, want) => { await put(await g(at[k])); for (let i = 0; i < (want ? 40 : 8) && !(want && (await g(WHO))[k]); i++) await t.frames(20); return (await g(WHO))[k]; };
    await K.boot(); await date("2026-11-17T11:00"); await t.frames(30); console.log("   offer", await send());
    const c0 = await g(`L3.wallet.coins`), week = {}, holy = {}; for (const k in at) week[k] = await look(k, true);
    t.check("a weekday: Mr. Swain, the client and the umbrella table are all there", week.swain && week.client && week.table, J(week));
    const wd = await t.L(HOLY); await date("2026-11-21T11:00"); await t.frames(60); const sh = await t.L(HOLY);
    t.check("nine stories, one calendar: a weekday for all of them, and Shabbos for all of them", Object.values(wd).every(x => x === false) && Object.values(sh).every(x => x === true), J([wd, sh]));
    for (const k in at) holy[k] = await look(k, false);
    t.check("Shabbos: nobody works, nobody stands there with an offer", !holy.swain && !holy.client && !holy.table, J(holy));
    t.check("and no coin moved", await g(`L3.wallet.coins`) === c0);
    // ── every story in its middle, and the page loaded again ──
    await date(null); await date("2026-11-17T11:00"); await t.frames(30);
    await g(`(ctx.hungry.debug.begin(), Object.assign(ctx.hungry.debug.S.cur, { step: "soup", gone: [] }), ctx.vanish.debug.S.offer && (ctx.vanish.debug.S.offer.met = 1), Object.assign(ctx.late.debug.S, { step: "policy", pol: { face: 45000, price: 1575, who: "glick", n: 0 } }), ctx.missing.debug.days(3), true)`);
    const STATE = `({ hungry: ctx.hungry.debug.S.cur && [ctx.hungry.debug.S.cur.step, ctx.hungry.debug.S.cur.seed, ctx.hungry.debug.S.n], vanish: ctx.vanish.debug.S.offer && [ctx.vanish.debug.S.offer.c, ctx.vanish.debug.S.offer.corner], late: [ctx.late.debug.S.step, ctx.late.debug.S.pol && ctx.late.debug.S.pol.face], missing: [ctx.missing.debug.S.step, ctx.missing.debug.S.day], coins: L3.wallet.coins })`;
    await t.frames(150); const was = await g(STATE);
    await t.page.reload(); await t.until(`__lulu3d.state === "title"`, "the title again", 60000); await K.boot(); await date("2026-11-17T11:00"); await t.frames(60);
    const now = await g(STATE); t.check("loaded again: each story is where it was, and the wallet too", J(was) === J(now), J([was, now]));
    const back = {}; for (const k in at) back[k] = await look(k, true); t.check("and they're standing there again", back.swain && back.client && back.table, J(back));
  },
}); void kit;
