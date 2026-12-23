// 💻🌳 features/computer + the Grove (roadmap 93 a): sending an app in, what the reviewer said, and REVIEW are done at a computer, against the LOCAL relay (never
// production). One page: she makes, sends, waits; as the admin she reviews it with the app running beside its text; it goes back, she hears it on her phone (which says where
// to go), mends it at the card, it's in; the phone's Grove has it; she copies one on the phone and finds the copy at the computer. Both ways up.
const { startRelay } = require("../lib/party3d.js");
const PORT = 32000 + (process.pid % 20000), URL_ = `ws://127.0.0.1:${PORT}`;
const APP = `app "Knish Counter"\nicon "star" "#4A90D9"\nabout "It counts how many knishes you ate."\nvar n = 0\nscreen main\n  text "Knishes: " .. n, "big"\n  button "One more" do\n    n = n + 1\n  end\n  button "Turn the radio on" do\n    radio.play("simcha")\n  end\nend\n`;
module.exports = {
  name: "computergrove", viewport: { width: 1280, height: 720 },
  query: `&enable=world,foot,phone,decor,usables,pins,town,hustle,phonestore,multiplayer,interiors,apps,appschool,computer&phonestore=1&appstier=2&mpurl=${encodeURIComponent(URL_)}`,
  save2d: { totalCoins: 777, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    Object.assign(process.env, { APPS: "1", ACCT_FAST: "1", APPS_STAFF: JSON.stringify({ BossLady: "admin" }), APPS_CFG: JSON.stringify({ ageMs: 0 }) }); const relay = await startRelay(PORT);
    try { await play(t); } finally { for (const k of ["APPS", "ACCT_FAST", "APPS_STAFF", "APPS_CFG"]) delete process.env[k]; relay.kill(); }
  },
};
async function play(t) {
  const H = require("../lib/computer.js")(t), { g, D, step } = H, PG = `window.__lulu3d.ctx.apps.debug`, fit = async nm => { const f = await H.fits(); t.check(`${nm} fits`, f === "ok", f); await t.shot(nm); };
  const see = async (re, box = "lcApp") => { const ok = await t.until(`${re}.test((document.getElementById(${JSON.stringify(box)}) || {}).innerText || "")`, String(re), 15000); return ok; };
  await g(`ctx.accounts.hello(true)`); await t.until(`window.__lulu3d.ctx.accounts.on`, "the account is up", 20000); const nm = await g(`ctx.accounts.setName("BossLady")`); t.check("a username", !!nm); await H.play(); const c0 = await H.coins(); await g(`ctx.accounts.hello(true)`);
  const phone = async () => { await g(`ctx.phone.openPhone("apps")`); await t.frames(4); for (let i = 0; i < 6 && (await H.nav()).page !== "home"; i++) await H.click("#lpBackBtn"); }, shut = async () => { await g(`(ctx.phone.closePhone(), true)`); await H.settle(); };
  await H.enter("luluHome"); await H.sit(); await t.until(`${PG}.GR.N.role() === "admin"`, "the relay knows her", 20000);
  const id = await g(`${D}.WS.create(${JSON.stringify(APP)}, "try").id`);
  await step("send it", async () => {
    await g(`(ctx.computer.debug.api.refresh({ top: true }), true)`); await t.frames(3); t.check("under the running app: Send it to the Grove", /Send it to the Grove/.test(await H.text(`.lc-side [data-do="grove"]`))); await H.click(`.lc-side [data-do="grove"]`); await see(/The Grove's rules/i); await fit("send");
    await H.say(/Send it$/); await see(/A reviewer tries every app/); t.check("sent: the three steps", await H.n("#lcApp .pg-steps .now") === 1); await fit("sent"); await H.click(`[data-lc="back"]`); t.check("back at the app: where it stands", /Waiting for a reviewer/.test(await H.text(".lc-side"))); await H.click(`[data-lc="back"]`);
  });
  await step("Review", async () => {
    await t.frames(4); t.check("Review is on the desktop, for a reviewer", await H.n("#lcApp [data-review]") === 1); await H.click("#lcApp [data-review]"); await see(/Knish Counter/); await fit("queue"); await H.click("#lcApp [data-rev]"); await t.until(`document.querySelectorAll("#paItems .pa-btn").length === 2`, "it runs", 15000);
    t.check("the app runs beside its own text: both in one look", await H.n(".lc-make.both #paItems") === 1 && /radio\.play/.test(await H.text(".lc-code")) && await t.L(`[...document.querySelectorAll("#lcApp .pw-tab")].map(b => b.textContent).join()`) === "Text,Decide"); await fit("review");
    await t.L(`document.querySelectorAll("#paItems .pa-btn")[1].click()`); await t.L(`document.querySelectorAll("#paItems .pa-btn")[0].click()`); await t.frames(2); t.check("what it would do is written down, not done", await g(`${D}.RV.V.did.join()`) === "radio.play simcha" && /Knishes: 1/.test(await H.items()), await H.items());
    await H.click(`#lcApp [data-ln="8"]`); await H.click(`#lcApp [data-tab="decide"]`); t.check("she decides with it still running beside her, as she left it", /Knishes: 1/.test(await H.items()), await H.items()); await H.click(`#lcApp [data-why="empty"]`); await H.type("#rvNote", "Add a way to start again."); await fit("decide");
    await H.size(390, 844); await fit("decide-up"); await H.click(`#lcApp [data-tab="try"]`); await fit("review-up"); await H.click(`#lcApp [data-tab="decide"]`); await H.size(1280, 720); await H.click(`#lcApp [data-do="no"]`); await see(/Nothing waiting/); await H.close();
  });
  await step("she hears it on her phone, mends it at the computer", async () => {
    await g(`ctx.accounts.hello(true)`); await t.until(`${PG}.GR.N.news().length === 1`, "news", 20000); await g(`ctx.phone.openPhone("messages", { pin: "grove" })`); await t.frames(5); if (!/needs one fix/.test(await H.text("#lpApp"))) { await H.say(/Knish Counter needs one fix/, "#lpApp"); await t.frames(3); }
    t.check("the letter says what, and that it's mended at a computer", /needs one fix/.test(await H.text("#lpApp")) && await H.n("#lpApp [data-way]") === 1 && await H.n("#lpApp [data-d]") === 0, (await H.text("#lpApp")).slice(0, 200)); await shut();
    t.check("ctx.apps.publish opens the page at the computer she stands by", await g(`ctx.apps.publish(${JSON.stringify(id)})`) === true && await t.until(`window.__lulu3d.ctx.computer.isOpen`, "open", 12000)); await see(/There isn't enough in it yet/); t.check("the reason, the reviewer's words, the line", /Add a way to start again/.test(await H.text()) && /line 8/i.test(await H.text())); await fit("fix");
    await H.click(`#lcApp [data-do="where"]`); t.check("Show me where → that very card", (await H.nav()).card === 8, JSON.stringify(await H.nav())); await H.click(`[data-lc="back"]`); await H.click(`#lcApp [data-tab="pip"]`); await H.type("#pwCode", (await t.L(`document.querySelector("#pwCode").value`)).replace(`button "Turn the radio on" do\n    radio.play("simcha")`, `button "Start again" do\n    n = 0`)); await H.click(`#lcApp [data-do="pipsave"]`);
    await H.click(`.lc-side [data-do="grove"]`); await H.say(/^Send it$/); await see(/A reviewer tries every app/); await H.close(); await H.sit(); await H.click("#lcApp [data-review]"); await see(/Knish Counter/); await H.click("#lcApp [data-rev]"); await see(/Knishes/); await H.click(`#lcApp [data-tab="decide"]`); await H.click(`#lcApp [data-do="yes"]`); await see(/Nothing waiting/);
    await g(`${D}.GR.N.mine(true)`); await g(`(${D}.WS.open(${JSON.stringify(id)}), ctx.computer.debug.api.refresh({ top: true }), true)`); await t.frames(3); t.check("it's in", /It's in the Grove/.test(await H.text(".lc-side")), await H.text(".lc-side")); await H.click(`.lc-side [data-do="grove"]`); await see(/It's in the Grove!/); t.check("no button that leads nowhere here", await H.n(`#lcApp [data-do="see"]`) === 0 && /On the phone it's in Apps/.test(await H.text())); await H.close();
  });
  await step("the phone: getting, looking, copying", async () => {
    await phone(); t.check("Review isn't on the phone any more; the Grove is", await H.n("#lpApp [data-review]") === 0 && await H.n("#lpApp [data-grove]") === 1 && await H.n("#lpApp [data-way]") === 1); await H.click("#lpApp [data-grove]"); await see(/Knish Counter/, "lpApp"); await H.click("#lpApp [data-gapp]"); await see(/See how it's made/, "lpApp"); await H.say(/^Add to my phone$/, "#lpApp"); t.check("she takes it", (await g(`ctx.apps.kept()`)).some(x => /^g\./.test(x)));
    t.check("no way into Review from here", await H.n(`#lpApp [data-do="greview"]`) === 0); await H.say(/^See how it's made$/, "#lpApp"); await see(/screen main/, "lpApp"); await H.click(`#lpApp [data-do="copy"]`); t.check("a copy: it waits at the computer, and the phone says so", /on your computer now/.test(await H.text("#lpToast")) && (await g(`ctx.apps.drafts()`)).length === 2, await H.text("#lpToast")); await shut();
    await H.sit(); t.check("…there it is, New", await H.n("#lcApp .pw-new") === 1 && await H.n(`#lcApp [data-draft^="my."]`) === 2); await H.click("#lcApp [data-review]"); await H.click(`#lcApp [data-do="grove"]`); await see(/Knish Counter/); await H.click("#lcApp [data-gapp]"); await see(/Open it in Review/); await H.click(`#lcApp [data-do="greview"]`); await t.until(`document.querySelectorAll("#paItems .pa-btn").length === 2`, "the live one in Review", 15000); t.check("a reviewer reaches any app that is in the Grove from the computer", true); await H.close();
  });
  t.check("not one coin from it", (await H.coins()) - c0 <= 12, String((await H.coins()) - c0));
}
