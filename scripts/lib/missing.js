// What the tests of features/missing share: a page on foot in Midwood with somebody gone, answering a dialog by words.
const V = require("./vanish.js");
exports.base = (o = {}) => { const b = V.base("midwood", o); return Object.assign(b, { query: b.query.replace("&enable=", "&enable=missing,react,careers,hustle,") }, o); };
exports.kit = t => {
  const K = V.kit(t, "midwood"), g = t.game, D = "ctx.missing.debug", boot = K.boot; K.D = D;
  K.boot = async () => { await boot(); await g(`(${D}.reset(), ctx.gone.debug.reset(), ${D}.F.holy = false, ${D}.F.hour = 12, 1)`); await g(`${D}.stage("small")`); };
  K.gone = (id = "a:herschel", o = {}) => g(`!!ctx.gone.add(${JSON.stringify(Object.assign({ id, name: "Herschel Pomerantz", key: "npcMan", colors: { Top: "#8E24AA" }, by: "test", place: "tlv-corn" }, o))})`);
  K.lm = p => g(`(() => { const F = ctx.foot.debug.F, l = ctx.town.plan.local(F.pos.x, F.pos.z); return [l.x, l.z]; })()`);
  K.act = async id => { const ok = await g(`(() => { const s = ctx.foot.spots().find(s => s.id === "missing:${id}"); if (!s || !s.pos()) return false; s.act(); return true; })()`); await t.frames(6); return ok; };
  K.idle = async (n = 90, pick = 0) => K.through(`!ctx.dialogOpen && !${D}.V.busy && !${D}.Q.busy`, n, pick);
  K.err = () => g(`${D}.err()`);
  return K;
};
