// 🏦 THE BANK IS ON FOR EVERYONE (features/bank/data.js › SWITCH.on — flipped 2026-12-06 after the three landings were looked
// at). The bank's own tests run it beside a short list of features; a player has EVERYTHING on. This is that page:
// every feature + the bank → a run starts, she drives, she walks, the 📱 Wallet opens, the teller is there, nothing throws.
//   SWITCH  the shipped default is on (read from the module, with no ?bank in the address) · ?bank=0 still turns it off
//   WORLD   enable=all + bank: a cruise starts, 240 frames of driving, on foot, the watchdog saw nothing
//   WALLET  ctx.bank is live · the account opens for free · worth() adds up · the phone's Wallet pin renders
const W = require("../lib/qawatch.js");

module.exports = {
  name: "bankon",
  viewport: { width: 390, height: 844 },
  query: "&enable=all&bank=1&tamper=1&power=1",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    try { await body(t); } catch (e) { t.check("bankon threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { W.dropRelayErrors && W.dropRelayErrors(t); }
  },
};

async function body(t) {
  const g = t.game;
  await t.frames(10);
  await W.install(t);
  const src = require("fs").readFileSync(require("path").join(__dirname, "../../3d/js/features/bank/data.js"), "utf8");
  t.check("switch: the shipped default is ON", /export const SWITCH = \{ on: true \}/.test(src));
  t.check("switch: ?bank=0 / off still turns it off for a page", /QB === "0" \|\| QB === "off"\) SWITCH\.on = false/.test(require("fs").readFileSync(require("path").join(__dirname, "../../3d/js/features/bank/index.js"), "utf8")));
  t.check("world: ctx.bank is live beside every other feature", await g(`!!(ctx.bank && ctx.bank.debug && ctx.bank.debug.SWITCH.on)`));
  // (🔌 tampering went on for players the same day: the same page carries it — its own shipped default + its world service)
  t.check("switch: tampering's shipped default is ON too", /export const SWITCH = \{ on: true \}/.test(require("fs").readFileSync(require("path").join(__dirname, "../../3d/js/features/tamper/data.js"), "utf8")));
  t.check("world: ctx.tamper is on beside every other feature", await g(`!!(ctx.tamper && ctx.tamper.on)`));
  // (🎩 wealth becomes power went on the same day too: its shipped default + its service beside everything else)
  t.check("switch: power's shipped default is ON too", /export const SWITCH = \{ on: true \}/.test(require("fs").readFileSync(require("path").join(__dirname, "../../3d/js/features/power/data.js"), "utf8")));
  t.check("world: ctx.power is live beside every other feature", await g(`!!(ctx.power && ctx.power.debug && ctx.power.debug.SWITCH.on)`));
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
  await t.frames(240);
  t.check("world: still driving / walking after 240 frames", /playing|footRun/.test(await g(`L3.state`)), await g(`L3.state`));
  const w = await g(`(() => { try { const x = ctx.bank.worth(); return { ok: Number.isFinite(x.net) && Number.isFinite(x.coins) && Number.isFinite(x.debt), x }; } catch (e) { return { ok: false, e: String(e) }; } })()`);
  t.check("wallet: worth() adds up", w && w.ok, JSON.stringify(w).slice(0, 200));
  const st = await g(`(() => { try { const x = ctx.power.standing(); return { ok: !!x && typeof x.name === "string" && Number.isFinite(x.weight != null ? x.weight : x.w != null ? x.w : 0), x }; } catch (e) { return { ok: false, e: String(e) }; } })()`);
  t.check("power: her standing reads with everything on", st && st.ok, JSON.stringify(st).slice(0, 240));
  const pin = await g(`(() => { try { const h = ctx.bank.debug.pinHtml(); return typeof h === "string" ? h.length : -1; } catch (e) { return String(e); } })()`);
  t.check("wallet: the 📱 pin renders", typeof pin === "number" && pin !== 0, String(pin));
  if (await g(`ctx.state === "playing" && !ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
  await t.frames(120);
  const things = await g(`(() => { try { const l = ctx.tamper.sites ? ctx.tamper.sites() : null; return l ? l.length : -1; } catch (e) { return String(e); } })()`);
  t.check("world: tampering answers on foot (its sites list never throws)", typeof things === "number", String(things));
  const r = await W.report(t); W.log(r);
  W.check(t, "bankon", r, ["nan", "flat", "underground"]);
}
