// 🌶️ D-pad ↓ in a dialog on foot only moves the choice: it is also the item button, and her pepper spray went off (at whoever was asking) while somebody was asking her something (garage/items.js read the raw button). With
// nobody talking the same button still sprays.
const { base, kit } = require("../lib/vanish.js");
module.exports = Object.assign(base("midwood", { hasTouch: false, query: "&enable=town,foot,garage,interiors,atmos&randomCalls=0", save2d: { totalCoins: 500, pepperSpray: 3, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" } }), {
  name: "dialogpad",
  async run(t) {
    const K = kit(t, "midwood"), g = t.game; await K.boot(); await t.L(`Promise.all([import("./js/core/ctx.js")]).then(([C]) => { window.__used = 0; C.on("item:use", e => { if (e && e.id === "pepper") __used++; }); return 1; })`); const used = () => t.L(`__used`);
    await t.L(`import("./js/core/dialog.js").then(m => { window.__r = "?"; m.choose("Somebody", "Which?", ["One", "Two"]).then(i => { window.__r = i; }); return 1; })`); await t.frames(60); await t.tap(13); await t.frames(20); t.check("D-pad ↓ in a dialog sprays nobody", (await used()) === 0); await t.tap(0); await t.frames(30); t.check("…it moved the choice", await t.L(`__r`) === 1 && (await used()) === 0); await t.frames(30); await t.tap(13); await t.frames(30); t.check("nobody talking: the button is the spray's again", (await used()) === 1);
  },
});
