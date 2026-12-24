// 🕸️ …and Mr. Presser, who pressed names, behind the socks in Jerusalem (features/weave → features/gone); the same walk through as weavegone, in the other town.
const { base, kit } = require("../lib/vanish.js"); const B = base("jerusalem");
module.exports = Object.assign(B, {
  name: "weavejlm", query: B.query.replace("&enable=", "&enable=weave,computer,apps,phonestore,community,connect,talk,"),
  async run(t) {
    const K = kit(t, "jerusalem"), g = t.game, D = "ctx.weave.debug", G = "ctx.gone.debug"; await K.boot(); await g(`(${G}.reset(), ${G}.V.force.holy = false, ${G}.V.force.hour = 12, ${D}.S.cold = ${D}.S.t + 7200, ${D}.street.leftTown("presser"), 1)`);
    const r = await g(`ctx.gone.get("weave:presser")`); t.check("he left Midwood in a hurry, over a flower", r && r.place === "jlm-socks" && /flower/.test(r.why), JSON.stringify(r).slice(0, 160));
    await K.before("jlm-socks"); t.check("somebody presses socks on Agrippas", await K.up("jlm-socks")); await t.frames(40); t.check(`she doesn't know him yet (${await K.label()})`, !/SHIMSHON|PRESSER/i.test(await K.label())); await t.shot("socks");
    await K.act(); await t.until(`__lulu3d.ctx.dialogOpen`, "he sees her", 8000); await t.frames(60); await t.shot("hawk"); const said = []; let prev = "";
    for (let i = 0; i < 90; i++) { const x = await t.L(`(document.querySelector("#dialog.open .text") || {}).textContent || ""`); if (x && x === prev) { if (!said.includes(x)) said.push(x); if (said.length === 2) await t.shot("words"); if (await t.L(`[...document.querySelectorAll("#dialog.open .opt")].some(b => b.style.visibility !== "hidden")`)) break; await K.line(); } prev = x; await t.frames(8); }
    t.check("he knows her: the daisy, the socks", /daisy[\s\S]*sock/i.test(said.join(" ")), said.join(" | ")); await t.shot("ask"); await K.answer(/I never saw you/); await K.idle(); t.check(`from now on he has a name (${await K.label()})`, /SHIMSHON/i.test(await K.label()));
    await g(`(${D}.S.cold = 0, ${D}.street.home(), 1)`); t.check("the street has forgotten: he's home", !await g(`ctx.gone.get("weave:presser")`)); t.check("nothing threw", !(await g(`${D}.LOG.filter(l => l.ev === "oops")`)).length);
  },
});
