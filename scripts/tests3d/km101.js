// 🐪 KILOMETER 101 (features/km101): there by the sherut, twenty salads by finger (the belt fills, lemonade makes room, a plate to Madam behind his back, caught
// when he looks), "I'm full" is remembered, the pita, no money → cucumbers, The Milk (drunk / burst / home to Ima), Salim's tea, Shabbos, the way out.
module.exports = {
  name: "km101", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,abroad,jerusalem,telaviv,interiors,perks,pins,atmos,sherut,km101,together&abroad=il&town=telaviv",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room", K = "ctx.km101.debug", M = `${R}.data.meal`; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "in Tel Aviv", 60000)) return;
    const coins = () => g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`), here = () => t.until(`${R} && ${R}.ready && ${R}.def.id === "km101"`, "at Kilometer 101", 60000);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`), click = async k => { await t.L(`(b => b && b.click())(document.querySelectorAll("#dialog .opt")[${k}])`); await t.frames(3); };
    /** Answer whatever is asked until stop(); rows = what she says. */
    const talk = async (rows, stop, max = 260) => { for (let i = 0; i < max; i++) { if (await stop()) return true; if (await g(`!!ctx.dialogOpen`)) { const o = await opts(), k = o.findIndex(x => rows.some(r => r.test(x))); if (o.length) await click(k < 0 ? 0 : k); else { await t.tap(0); await t.frames(2); } } else await t.frames(4); } return false; };
    const start = (what, arg = R) => g(`(${R}.busy = true, window.__done = false, ${what}(${arg}).finally(() => { window.__done = true; if (${R}) ${R}.busy = false; }), true)`);
    await g(`(${K}.X.shut = false, ${K}.X.fast = 4, ctx.sherut.debug.street.force = false, ctx.sherut.go("km101"))`);
    if (!await t.until(`${R} && ${R}.ready && ${R}.def.id === "sherutCabin"`, "in the van", 60000)) return; await g(`ctx.sherut.debug.nap()`); if (!await here()) return;
    t.check("there by the sherut; she starts there from now on", await g(`ctx.abroad.at`) === "km101"); const c0 = await coins();
    t.check("people are passing through", await g(`${R}.people.length`) >= 6);
    // the meal
    await start(`${K}.meal`); await talk([/menu/], () => g(`!!(${M} && ${R}.data.shot === "seat" && ${M}.tasted >= 3)`).then(async ok => { if (!ok && await g(`!!(${M} && ${R}.data.shot === "seat" && !${M}.bite)`)) await t.tap(0); return ok; }));
    const a = await g(`({ n: ${M}.n, tasted: ${M}.tasted, full: ${M}.full, belt: document.getElementById("kmBelt").classList.contains("on") })`); t.check("he brings four at a time, she tastes, the belt shows", a.n >= 4 && a.n % 4 === 0 && a.tasted >= 3 && a.full > 0.05 && a.belt, JSON.stringify(a));
    const give = async watch => { await t.until(`!${M}.bite && !${M}.give`, "hand free", 8000); return g(`(() => { const m = ${M}, i = m.plates.findIndex(p => p.s && p.tasted && p.k > 0.02); if (i < 0) return -1; Object.defineProperty(m, "watch", { configurable: true, get: () => ${watch}, set() {} }); m.sel = i; m.wantGive = true; return i; })()`); };
    let i = await give(false); await t.until(`${M}.gave === 1`, "Madam took it", 8000); t.check("his back turned: the plate is Madam's", await g(`${M}.plates[${i}].k`) === 0);
    await t.tap(0); await t.until(`${M}.plates.some(p => p.s && p.tasted && p.k > 0.02)`, "another one tasted", 8000); i = await give(true); await t.until(`${M}.caught === 1`, "he saw", 8000); t.check("he sees: the plate comes back full", await g(`${M}.plates[${i}].k`) === 1);
    await t.until(`!${M}.bite && !${M}.give`, "hand free", 8000); await g(`(${M}.sel = ${M}.plates.findIndex(p => p.lemon), window.__f = ${M}.full = 0.6)`); await t.tap(0); await t.until(`${M}.full < 0.5`, "lemonade makes room", 8000).then(async ok => ok || console.log(await g(`(() => { const m = ${M}; return JSON.stringify({ sel: m.sel, lemon: m.lemon, full: m.full, bite: !!m.bite, give: !!m.give, over: m.over, k: m.plates.map(p => (p.lemon ? "L" : "") + p.k) }); })()`)));
    // an empty plate gets no ring and no words: the ring goes on to one with something on it
    await t.until(`!${M}.bite && !${M}.give`, "hand free", 8000); await g(`(() => { const m = ${M}; window.__k = m.plates.map(p => p.k); const keep = m.plates.length - 1; m.plates.forEach((p, i) => { if (p.s && i !== keep) p.k = 0; }); m.sel = m.plates.findIndex(p => p.s && p.k === 0); return 1; })()`); await t.frames(6);
    const pl = await g(`(() => { const m = ${M}, p = m.plates[m.sel]; return { on: !!p && (p.lemon ? m.lemon > 0 : p.k > 0.02), ring: ${R}.data.ring.visible }; })()`); t.check("never on an empty plate", pl.on && pl.ring, JSON.stringify(pl));
    // upright: nobody's words lie on the belt, the hearts or the phone
    await g(`(${R}.bubble("You didn't order it? Nobody ordered it. It's a salad, not a decision.", ${R}.lulu.obj, 9), 1)`); let on = 0; for (let i = 0; i < 8; i++) { await t.frames(4); if (i > 2) on = Math.max(on, await g(`${R}.data.bubblesOn()`)); } t.check("no bubble on the belt", on === 0, on); if (process.env.SHOT) await t.shot("km101-belt");
    await g(`(${M}.plates.forEach((p, i) => { p.k = window.__k[i] == null ? p.k : window.__k[i]; }), 1)`);
    await g(`(${M}.full = 0.99)`); for (let k = 0; k < 20 && !await g(`!!${M}.over`); k++) { await t.tap(0); await t.frames(6); }
    await talk([/mother/i, /Pay for/], () => g(`window.__done === true`)); const S = await g(`JSON.parse(JSON.stringify(ctx.km101.S))`);
    t.check("full: she asks for a box; he remembers", S.last === "box" && S.box === true && S.n === 1 && S.best >= 4, JSON.stringify(S)); t.check("the pita: 12 coins; fed", c0 - await coins() === 12 && await g(`ctx.perks.has("fed")`), String(c0 - await coins()));
    // The Milk
    await t.frames(10); const milk = async (rows, play) => { await g(`(${R}.busy = true, window.__done = false, ${R}.hots.find(h => h.id === "milk").action(${R}).finally(() => { window.__done = true; ${R}.busy = false; }), true)`); for (let k = 0; k < 160 && !await g(`window.__done`); k++) { if (await g(`!!ctx.dialogOpen`)) { const o = await opts(); if (o.length) await click(Math.max(0, o.findIndex(x => rows.test(x)))); else { await t.tap(0); await t.frames(2); } } else if (play && await g(`!!${R}.mode`)) await play(); else await t.frames(4); } };
    // (the camera has looked at the bag on the counter: copying it for her hand threw, and the milk she paid for never came)
    await g(`(${R}.pieceOf(${R}.data.bag.children[0]), true)`);
    await milk(/road/); t.check("one for the road", (await g(`ctx.km101.S.milk`)) === 1); await milk(/here/, async () => { await g(`${R}.squeezeTest = true`); await t.frames(14); await g(`${R}.squeezeTest = false`); await t.frames(6); }); t.check("squeezed, not burst: a faster walk", await g(`ctx.perks.has("coffee")`) && (await g(`ctx.km101.S.drank`)) === 1);
    await milk(/here/, async () => { await g(`${R}.squeezeTest = true`); await t.frames(20); }); t.check("held too long: it bursts, and life goes on", (await g(`ctx.km101.S.drank`)) === 2 && await g(`!${R}.mode`)); await g(`${R}.squeezeTest = false`);
    // tea, Madam
    await g(`(${R}.busy = true, window.__done = false, ${R}.hots.find(h => h.id === "tea").action(${R}).finally(() => { window.__done = true; ${R}.busy = false; }), true)`); await talk([/Where are you from/], () => g(`window.__done === true`)); t.check("three glasses with Salim", (await g(`ctx.km101.S.tea`)) === 1 && await g(`ctx.perks.has("rested")`));
    // broke: cucumbers
    await g(`import("/3d/js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 2); return true; })`); await start(`${K}.meal`); await talk([/looking/], () => g(`!!(${M} && ${R}.data.shot === "seat" && ${M}.n > 0)`)); await g(`(${M}.full = 0.99)`); for (let k = 0; k < 20 && !await g(`!!${M}.over`); k++) { await t.tap(0); await t.frames(6); }
    await talk([/move/], () => g(`window.__done === true`)); t.check("no money: she cuts cucumbers, owes nothing", await coins() === 2 && (await g(`ctx.km101.S.peeled`)) === 1 && await g(`!${R}.data.owe`)); t.check("the box is remembered as a compliment, \"I can't move\" isn't", ["insulted", "mother"].includes(await g(`ctx.km101.S.last`)));
    // LEAVE put her back at the same counter, every time: it asks what the van asks
    const same = () => g(`${R} === window.__rt101 && !${R}.leaving && !${R}.busy`), leave = () => g(`(window.__rt101 = ${R}, ${R}.askLeave(), true)`); let asked = "";
    await leave(); await talk([/^🚪/, /Not now/], async () => { const o = await opts(); if (o.some(x => /Jerusalem/.test(x))) asked = o.join(" | "); return !!asked && !await g(`!!ctx.dialogOpen`); }); await t.frames(10); t.check("LEAVE asks where to; Not now: she's still there, and free to walk", /Jerusalem/.test(asked) && /Not now/.test(asked) && await same(), asked);
    // out again, by the van; Ima finds what she brought
    await leave(); await talk([/^🚪/, /Jerusalem/], () => g(`!!(${R} && ${R}.def.id === "sherutCabin" && ${R}.ready)`)); t.check("the van takes her on", await g(`!!ctx.sherut.riding && ctx.sherut.riding.to === "jerusalem"`)); await g(`ctx.sherut.debug.nap()`); if (!await t.until(`__lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 90000)) return;
    await g(`(ctx.emit ? ctx.emit("abroad:home", {}) : import("/3d/js/core/ctx.js").then(m => m.emit("abroad:home", {})), true)`); await t.frames(4); t.check("home: the milk and the box are Ima's now", (await g(`ctx.km101.S.milk`)) === 0 && !(await g(`ctx.km101.S.box`)));
    // Shabbos: the kitchen sleeps
    await g(`(${K}.X.shut = true, ctx.km101.go(), true)`); if (!await here()) return; t.check("Shabbos: no lunch, no milk; Salim, Madam and the van are there", JSON.stringify(await g(`["sit", "milk", "tea", "camel", "door"].map(id => { const h = ${R}.hots.find(q => q.id === id); return !h.enabled || !!h.enabled(${R}); })`)) === "[false,false,true,true,true]");
    await g(`(ctx.sherut.debug.R.force.rest = true, true)`); await leave(); await talk([/^🚪/, /Tel Aviv/], () => g(`ctx.town.id === "telaviv" && ctx.state === "footRun"`)); t.check("…and LEAVE takes her to town on Shabbos too", await t.until(`__lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "in Tel Aviv, on Shabbos", 60000));
  },
};
