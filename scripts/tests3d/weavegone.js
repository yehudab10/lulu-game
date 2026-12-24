// 🕸️ THE MAN WITH THE FLOWER'S OTHER END (features/weave → features/gone): Feivel talked to a daisy in Midwood and left in a hurry; she meets him behind a juice cart in Tel Aviv, by his own words,
// on a phone held upright; he knows it was her; nobody else is told; when the street has forgotten he is home again. And somebody whose computer page she opens answers from under the sun.
const { base, kit } = require("../lib/vanish.js"); const B = base("telaviv");
module.exports = Object.assign(B, {
  name: "weavegone", query: B.query.replace("&enable=", "&enable=weave,computer,apps,phonestore,community,connect,talk,"),
  async run(t) {
    const K = kit(t, "telaviv"), g = t.game, D = "ctx.weave.debug", G = "ctx.gone.debug"; await K.boot(); await g(`(${G}.reset(), ${G}.V.force.holy = false, ${G}.V.force.hour = 12, ${D}.S.cold = ${D}.S.t + 7200, ${D}.street.leftTown("feivel"), 1)`);
    const r = await g(`ctx.gone.get("weave:feivel")`); t.check("he left Midwood in a hurry, over a flower", r && r.place === "tlv-juice" && /flower/.test(r.why), JSON.stringify(r).slice(0, 160));
    await K.before("tlv-juice"); t.check("somebody squeezes oranges on the Tayelet", await K.up("tlv-juice")); await t.frames(40); t.check(`she doesn't know him yet (${await K.label()})`, !/COCO|FEIVEL/i.test(await K.label())); await t.shot("juice");
    await K.act(); await t.until(`__lulu3d.ctx.dialogOpen`, "he sees her", 8000); await t.frames(60); await t.shot("hawk"); const said = []; let prev = "";
    for (let i = 0; i < 90; i++) { const x = await t.L(`(document.querySelector("#dialog.open .text") || {}).textContent || ""`); if (x && x === prev) { if (!said.includes(x)) said.push(x); if (said.length === 2) await t.shot("words"); if (await t.L(`[...document.querySelectorAll("#dialog.open .opt")].some(b => b.style.visibility !== "hidden")`)) break; await K.line(); } prev = x; await t.frames(8); }
    t.check("he knows her: the daisy, the macaroons", /daisy|flower|straight/i.test(said.join(" ")), said.join(" | ")); await t.shot("ask"); await K.answer(/I never saw you/); await K.idle(); t.check(`from now on he has a name (${await K.label()})`, /COCO/i.test(await K.label()));
    await g(`(${D}.S.cold = 0, ${D}.street.home(), 1)`); t.check("the street has forgotten: he's home", !await g(`ctx.gone.get("weave:feivel")`)); t.check("nothing threw", !(await g(`${D}.LOG.filter(l => l.ev === "oops")`)).length);
  },
});
