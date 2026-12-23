// ⚖️ SUING EVERYBODY (features/bigshot/suits.js — ci/bigshot, roadmap 99, landing 4), played on a phone held upright, in Midwood:
//   Gimpel by the courthouse steps · a tree, a bird, two stars: each filed with him, each heard in Courtroom 2B · what she answers makes it cheaper, never pays
//   · the bird wins and gets his bench · Ima comes out of the bag · then Everybody sues HER · nothing on Shabbos · an empty purse
const B = require("../lib/bigshot.js");
module.exports = {
  name: "bigshotsuit", viewport: { width: 390, height: 844 }, hasTouch: true, query: B.query, save2d: B.save2d, save3d: B.save3d,
  async run(t) {
    const H = B.tools(t), g = H.g, D = B.D, coins = () => g(`L3.wallet.coins`), suit = id => g(`JSON.parse(JSON.stringify(${D}.S.suits["${id}"] || null))`), room = `__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`;
    t.check("▶ PLAY → in the world", await H.play()); await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), 1)`);
    const court = () => g(`(() => { const b = ctx.town.spot("court"), f = ctx.foot.pos; f.set(b.x + b.nx * 4, 0.02, b.z + b.nz * 4); ctx.foot.obj.position.copy(f); return 1; })()`), toGimpel = async () => { const A = await g(`(({ x, z, nx, nz }) => ({ x, z, nx, nz }))(${D}.SU.at)`); await H.at(A.x + A.nx * 1.7, A.z + A.nz * 1.7); return A; };
    await court(); t.check("Gimpel, Esq. stands by the courthouse, with his sign", await t.until(`!!__lulu3d.ctx.bigshot.debug.SU.p`, "Gimpel", 20000)); const A = await toGimpel(); await H.look(Math.atan2(-A.nx, -A.nz) + 0.5); await t.shot("gimpel");
    t.check("his pin is on the map", await g(`!!ctx.pins.get("bigshot:law:midwood")`)); await t.tap(0); t.check("✋ he's a person you talk to", await t.until(`__lulu3d.ctx.dialogOpen`, "talk", 8000)); await H.answer(/Nobody. I'm fine/); await H.over();
    const file = async re => { await court(); await t.until(`!!__lulu3d.ctx.bigshot.debug.SU.p`, "Gimpel", 20000); await toGimpel(); const c = await coins(); await g(`(${D}.gimpelTalk(), 1)`); await t.frames(6); const ok = re ? await H.answer(re) : true; await H.over(); return [ok, c - await coins()]; };
    const goIn = async () => { await court(); await g(`(ctx.civic.enter("court"), 1)`); await t.until(room, "the lobby", 30000); await t.frames(12); }, goOut = async () => { await g(`(__interiors.force.escape = false, ctx.dialogOpen = false, __interiors.room.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(10); };
    /** The hearing, tapped through; `shots` = whose close-up to keep. → everything that was said. */
    const hear = async (id, picks, shots = []) => {
      await goIn(); const label = await g(`(() => { const r = __interiors.room, h = r.hots.find(h => /against/.test(typeof h.label === "function" ? h.label(r) : h.label || "")); if (!h) return ""; const l = typeof h.label === "function" ? h.label(r) : h.label; r.use(h); return l; })()`);
      await t.until(`__lulu3d.state === "placesHearing"`, id, 30000); let k = 0; const said = [], c = await coins(), seen = {};
      for (let i = 0; i < 260 && await g(`ctx.state`) === "placesHearing"; i++) {
        const o = await t.L(`(() => { const d = document.querySelector("#dialog"), open = __lulu3d.ctx.dialogOpen; return { n: open ? d.querySelectorAll("button").length : 0, w: open ? d.textContent : "" }; })()`), who = await g(`(ctx.civic.courts.debug.H() || {}).speaker || ""`);
        if (o.w) said.push(o.w); if (who && !seen[who]) { seen[who] = 1; if (shots.includes(who)) { await t.frames(40); await t.shot(`${id}-${who}`); } }
        if (o.n >= 3) { await H.answer(picks[k++], "true"); } else { await t.tap(0); await t.frames(5); }
      }
      await t.until(room, "the lobby again", 30000); await t.frames(6); const out = { label, said: said.join("\n"), who: Object.keys(seen), paid: c - await coins(), asked: k, s: await suit(id) }; await goOut(); return out;
    };

    // ── a tree ──
    let f = await file(/A tree/); t.check("a tree: 220, and he takes off his glasses", f[0] && f[1] === 220 && (await suit("tree")).st === "filed", String(f)); f = await file(null); t.check("…he won't file two at once", f[1] === 0 && !(await suit("bird")));
    let r = await hear("tree", [/It started it/, /Thank you, tree/], ["tree", "grossman"]); t.check("Lulu against a tree: the tree is there, and Mr. Grossman", /tree/.test(r.label) && r.who.includes("tree") && r.who.includes("grossman") && r.asked === 2, r.who.join());
    t.check("she says what she picked, the first word too", /It started it/.test(r.said)); t.check("two good answers: gift tax, half off", r.paid === 60 && r.s.st === "heard" && r.s.good === 2 && /gifts/.test(r.said), `${r.paid}`);
    t.check("the court's own prosecutor is back in his place for the next one", await t.L(`import("./js/features/law/court.js").then(m => m.courtStage()).then(C => C.prosecutor.obj.visible && C.me.obj.visible)`));
    t.check("the town heard", await g(`!!ctx.talk.has("bigshotSuit")`));

    // ── a bird ──
    f = await file(/A bird/); t.check("a bird: 260", f[0] && f[1] === 260, String(f)); r = await hear("bird", [/I know that face/, /Do you know who I AM/], ["bird", "taub"]);
    t.check("Lulu against a bird: the bird wins, and it costs her all of it", r.paid === 200 && r.s.good === 0 && /find for the BIRD/.test(r.said), `${r.paid}`);
    await court(); t.check("…and the bench by the steps is his, in writing", await t.until(`!!__lulu3d.ctx.bigshot.debug.SU.bird`, "the bench", 10000)); await g(`(() => { const s = ${D}.SU.benchAt, b = ctx.town.spot("court"), f = ctx.foot.pos; f.set(s.x + b.nx * 1.6 + b.ux * 1.2, 0.02, s.z + b.nz * 1.6 + b.uz * 1.2); ctx.foot.obj.position.copy(f); return 1; })()`); await H.look(Math.atan2(-A.nx, -A.nz), 0.12); await t.frames(20); await t.shot("bench");

    // ── two stars ──
    f = await file(/Two stars/); t.check("two stars: 180", f[0] && f[1] === 180, String(f)); r = await hear("review", [/going to call today/, /come for supper/], ["bag", "ima"]);
    t.check("the reviewer in the bag is Ima", r.who.includes("bag") && r.who.includes("ima") && /IMA\?!/.test(r.said)); t.check("…30, and one phone call", r.paid === 30 && r.s.good === 2, `${r.paid}`);

    // ── Everybody ──
    f = await file(/Let them come/); t.check("then Everybody sues HER, and Gimpel does it for nothing", f[0] && f[1] === 0 && (await suit("all") || {}).st === "filed", String(f)); await g(`(L3.wallet.spend(L3.wallet.coins - 90), 1)`);
    r = await hear("all", [/Do you know who I am/, /Pizza, on me/], ["ima", "bird"]); t.check("Everybody v. Lulu: the tree, the bird, Mr. Grossman, Mrs. Taub, Ima with soup", ["tree", "bird", "grossman", "taub", "ima"].every(k => r.who.includes(k)), r.who.join());
    t.check("a coin for everybody, but never more than she has", r.paid === 90 && (await coins()) === 0, `${r.paid}`); f = await file(null); t.check("no more cases", f[1] === 0 && await g(`!ctx.civic.courts.caseIn("midwood") || !/^bigshot/.test(ctx.civic.courts.caseIn("midwood").id)`));

    // ── Shabbos, and an empty purse ──
    await g(`(${D}.FORCE.holy = true, 1)`); t.check("Shabbos: he's home, and nothing is heard", await t.until(`!!__lulu3d.ctx.bigshot.debug.SU.sign && !__lulu3d.ctx.bigshot.debug.SU.p`, "home", 8000)); await g(`(${D}.S.suits = { tree: { st: "filed" } }, 1)`); t.check("…not even a tree", await g(`!/^bigshot/.test((ctx.civic.courts.caseIn("midwood") || {}).id || "")`));
    await g(`(${D}.FORCE.holy = false, ${D}.S.suits = {}, 1)`); f = await file(/A tree/); t.check("no coins: the other Gimpel says no credit", f[1] === 0 && !(await suit("tree")));
  },
};
