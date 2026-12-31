// 🏢 THE PARKWAY ARMS (features/apartments + realestate/flats.js): an apartment house in Midwood whose apartments are homes like any other.
//   • it stands there; nobody else's address moved; its door, its pin; the lobby, the super, the mailboxes
//   • the elevator: buttons / keyboard; nobody pressing anything → she walks out by herself; stopAt(floor) from outside; a floor of twelve doors
//   • buy one at its door, go in (the window, no house sign), furnish it, reload: hers with everything in it; sell it
//   • golden rule 5, simulated: every apartment, every pair of days: buying and selling again always costs; the given one goes round for one coin, never more
//   • an apartment given (gift.js): three rooms, one coin, once; a full building grows a floor; another door when somebody else has it: everything comes along
//   • ?apartments=0: no building, and what she owns is still hers in the save
// a page of its own, without the game: what is hers follows from the save alone
const SOLO = `<!DOCTYPE html><html><head><meta charset="utf-8"><script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.min.js","three/addons/":"./vendor/three/examples/jsm/"}}</script></head><body style="margin:0"><canvas id="c" style="width:100vw;height:100vh;display:block"></canvas><script type="module">
import * as THREE from "three"; import { makeSet } from "./js/core/sets.js"; import { registerModels, ensureModels } from "./js/models.js"; import { buildFlat, herFlat } from "./js/features/apartments/flat.js"; import { buildLobby, buildHall, buildCab } from "./js/features/apartments/parts.js";
try {
registerModels({ homesKit: "homes_kit" }); await ensureModels(["homesKit"]);
const r = new THREE.WebGLRenderer({ canvas: document.getElementById("c"), antialias: true }); r.setSize(innerWidth, innerHeight, false); r.localClippingEnabled = false; r.outputColorSpace = THREE.SRGBColorSpace;
const save = { realestate: { owned: { "midwood:18:96": { town: "midwood" }, "midwood:9011:4": { town: "midwood 280", gift: true, since: 5 } }, decor: { "midwood:9011:4": { rug: "round", couch: "avocado", bed: "canopy", lamp: "neon", wallpaper: "clouds", shelf: "globes" } } } };
const her = herFlat(save), set = makeSet({ light: "indoor", shadows: false, room: true }); const R = { set, data: {}, cols: [], bounds: {}, spots: {}, add: (...o) => set.add(...o), own: (...o) => set.own(...o) };
const V = buildFlat(R, { id: her.id, decor: her.decor, hour: 18.4 }); set.camera.aspect = innerWidth / innerHeight; set.camera.fov = 62; set.camera.position.set(V.lx + 0.4, 2.1, 3.4); set.camera.lookAt(V.lx, 1.3, -3); set.camera.updateProjectionMatrix(); if (V.view.update) V.view.update(0.1, set.camera); r.render(set.scene, set.camera);
const n = r.info.render.calls, own = x => x, parts = [buildLobby(own), buildHall(own, 11), buildHall(own, "PH"), buildCab(own)].map(o => !!(o && o.g)); window.__solo = { her, calls: n, tris: r.info.render.triangles, parts, game: !!window.__lulu3d }; r.render(set.scene, set.camera);
} catch (e) { window.__solo = { err: String(e.stack || e) }; }
</script></body></html>`;
module.exports = {
  name: "apartments",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,foot,apartments,realestate,decor,gallery,pins,homes,minimap",
  save2d: { totalCoins: 60000 },
  async run(t) {
    const g = t.game, J = JSON.stringify, IN = "ctx.apartments.debug.IN", RT = `${IN}.NOW.rt`;
    const town = async () => {
      await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return false;
      await g(`ctx.town.enter({ town: "midwood", speed: 0, quiet: true })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.homes().length > 100`, "in Midwood", 60000)) return false;
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); return t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    };
    const until = (c, w, ms = 30000) => t.until(`(() => { const L3 = __lulu3d, ctx = L3.ctx; return ${c}; })()`, w, ms);
    const go = async (place, unit) => { await g(`(ctx.apartments.enter(${place ? `{ place: ${place}, unit: ${unit} }` : ""}), true)`); return until(`L3.state === "interior" && ${RT} && ${RT}.data.apt.place === ${place || 1}`, `in the building (${place || "lobby"})`, 60000); };
    if (!await town()) return;

    // ── the building ──
    const b = await g(`(() => { const s = ctx.town.spot("apartments"), L = ctx.town.plan.local(s.x, s.z, {}), M = ctx.apartments; return { at: [L.x, L.z], floors: M.floors().length, ids: ctx.realestate.flats.free().length, ok: ctx.realestate.flats.free().every(id => /^(lakewood|midwood):-?\\d{1,4}:-?\\d{1,4}$/.test(id)), houses: ctx.realestate.homes().length, clash: ctx.realestate.homes().some(r => M.parse(r.id)), pin: ctx.pins.list().some(p => p.name === "The Parkway Arms") }; })()`);
    const at = await g(`ctx.realestate.debug.S && import("./js/features/apartments/data.js").then(d => ({ AT: d.AT, g: d.groundOf("midwood:9014:3"), h: d.groundOf("midwood:98:-9") }))`);
    t.check("at least 150 apartments, ids the relay takes, none of them a house's", b.ids >= 150 && b.ok && !b.clash, J(b));
    t.check("the door on the ground is where data.js says", Math.hypot(b.at[0] - at.AT[0], b.at[1] - at.AT[1]) < 1.5 && !!at.g && at.h === null, J([b.at, at]));
    t.check("on the Map and the minimap by its name", b.pin);
    const pr = await g(`(() => { const F = ctx.realestate.flats, V = ctx.realestate.valueOf, L = F.flatsFor(), H = ctx.realestate.homes(); return { low: Math.min(...L.map(V)), house: Math.min(...H.map(r => r.price)), three: Math.min(...L.filter(r => r.rooms === 3).map(V)), board: ctx.realestate.listings().filter(r => r.apt).length }; })()`);
    t.check("the cheapest apartment is well below the cheapest house, and the realtor has some on the board", pr.low < pr.house * 0.6 && pr.low >= 2000 && pr.three > pr.low && pr.board >= 2, J(pr));

    // ── lobby + elevator ──
    if (!await go(0, 0)) return; await t.frames(20);
    const spots = await g(`${RT}.hots.filter(h => !h.enabled || h.enabled(${RT})).map(h => typeof h.label === "function" ? h.label() : h.label)`);
    t.check("the lobby: out, the super, the elevator, the mailboxes", ["outside", "super", "elevator", "mailboxes"].every(w => spots.some(s => String(s).includes(w))), J(spots));
    const lift = async () => { await until(`!${RT}.data.apt.inCab && !${RT}.auto && !${RT}.busy`, "she stands still", 20000); await g(`(${RT}.hots.find(h => h.id === "lift").action(${RT}), true)`); return until(`ctx.apartments.debug.E.phase === "panel" && document.querySelector(".apt-grid")`, "the panel is up", 30000); };
    if (!await lift()) return;
    await until(`Math.abs(document.querySelector(".apt-panel").getBoundingClientRect().width - document.querySelector(".apt-panel").offsetWidth) < 0.5`, "the panel has popped up to its size", 10000);
    const btn = await g(`(() => { const r = [...document.querySelectorAll(".apt-b, .apt-panel .btn")].map(e => e.getBoundingClientRect()); return { min: Math.min(...r.map(x => Math.min(x.width, x.height))), n: r.length, out: r.filter(x => x.left < 0 || x.right > innerWidth || x.top < 0).length }; })()`);
    t.check("the panel's buttons: 44 px or more, none cut off at the sides", btn.min >= 44 && btn.out === 0 && btn.n >= 16, J(btn));
    await g(`(ctx.apartments.debug.riders.force = "none", document.querySelector('.apt-b[data-f="7"]').click(), true)`);
    t.check("she presses 7: the doors open on 7 and she's out in the hallway", await until(`${RT}.data.apt.place === 7 && !${RT}.data.apt.inCab && !ctx.apartments.debug.E.phase`, "on 7", 60000));
    const doors = await g(`${RT}.hots.filter(h => /7[A-M]/.test(typeof h.label === "function" ? h.label() : h.label)).length`); t.check("twelve doors on the floor", doors === 12, String(doors));
    // (a few frames after it came up: in the very first one the card hasn't been given a button yet, and which frame a key falls into is luck)
    if (!await lift()) return; await t.frames(6); await t.tap(9);
    t.check("☰ at the panel pauses, as everywhere…", await until(`ctx.paused && !!document.querySelector(".pause-card")`, "paused", 10000));
    await g(`([...document.querySelectorAll(".pause-card button")].find(b => /Resume/.test(b.textContent)).click(), true)`);
    t.check("…and Resume brings the panel back", await until(`!ctx.paused && ctx.apartments.debug.E.phase === "panel" && !!document.querySelector(".apt-grid")`, "the panel again", 10000));
    for (const [k, w] of [["Escape", "Esc is the open card's Back, as on every card"], ["Backspace", "Backspace (○)"]]) {
        if (k !== "Escape" && !await lift()) return; await t.frames(6); await t.key(k); t.check(`${w}: no pause, she steps out where she was`, await until(`!ctx.paused && !ctx.apartments.debug.E.phase && !${RT}.data.apt.inCab && ${RT}.data.apt.place === 7`, "stepped out", 20000));
    }
    if (!await lift()) return;
    t.check("nobody presses anything: she walks out by herself", await until(`!ctx.apartments.debug.E.phase && !${RT}.data.apt.inCab && ${RT}.data.apt.place === 7`, "out by herself", 90000));
    t.check("…and the panel is gone from the screen", await until(`!(document.querySelector(".apt-grid") && document.querySelector(".apt-grid").getClientRects().length)`, "the panel is gone", 5000));
    if (!await lift()) return; await g(`(window.__stop = false, ctx.apartments.elevator.stopAt(12).then(() => { window.__stop = true; }), true)`);
    t.check("told from outside to stop at 12: it does", await until(`window.__stop && ${RT}.data.apt.place === 12 && !${RT}.data.apt.inCab && !ctx.apartments.debug.E.phase`, "stopped at 12", 60000));

    // ── hers ──
    const c0 = await g(`L3.wallet.coins`), id = await g(`(() => { const F = ctx.realestate.flats, r = F.flatsFor().filter(r => r.rooms === 3)[0] || F.flatsFor()[0]; return ctx.realestate.debug.buyNow(r.id) ? r.id : null; })()`), I = J(id), f = +id.split(":")[1] - 9000, u = +id.split(":")[2];
    const own = await g(`({ own: ctx.realestate.owns(${I}), paid: ctx.realestate.registry.get(${I}).paid, coins: L3.wallet.coins, saved: ctx.realestate.debug.S.owned[${I}].address })`);
    t.check("she buys one: hers, paid, 280 Ocean Parkway", own.own && own.paid > 0 && own.coins === c0 - own.paid && /280 Ocean Parkway/.test(own.saved), J(own));
    const inFlat = async () => { await g(`(L3.state === "interior" && ${RT} && ${RT}.leave(), true)`); await until(`L3.state === "footRun"`, "out on the street", 30000); if (!await go(f, u)) return false; const lab = await g(`${RT}.hots.map(h => typeof h.label === "function" ? h.label() : h.label).find(l => /go home/.test(l)) || ""`); t.check("her door says so", !!lab, lab); await g(`(ctx.apartments.debug.HOST.open(${RT}, ctx.apartments.parse(${I})), true)`); return until(`L3.state === "interior" && ctx.realestate.debug.CUR.rt && ctx.realestate.debug.CUR.rt.data.V`, "in her apartment", 60000); };
    if (!await inFlat()) return; await t.frames(40);
    const V = await g(`(() => { const R = ctx.realestate.debug.CUR.rt; return { win: !!R.hots.find(h => h.id === "window"), view: !!(R.data.V.flat && R.data.V.flat.view), mode: ctx.realestate.debug.CUR.mode }; })()`);
    t.check("a flat: the big window with its view", V.win && V.view && V.mode === "owner", J(V)); await t.shot("flat");
    await g(`(ctx.realestate.debug.S.decor[${I}] = { door: "sky", porch: "baskets" }, ctx.home.setStartAt({ town: "midwood", key: ${I}, door: { x: 0, z: 0 }, face: 0, label: "x" }), true)`);
    await g(`(ctx.realestate.debug.CUR.rt.leave(), true)`); t.check("out of her door: the hallway on her floor", await until(`L3.state === "interior" && ${RT} && ${RT}.data.apt.place === ${f}`, "back in the hallway", 60000));
    await g(`(${RT}.leave(), true)`); t.check("out of the building: the sidewalk", await until(`L3.state === "footRun"`, "the sidewalk", 30000)); await g(`(__lulu3d.saveNow ? __lulu3d.saveNow() : 0, true)`); await t.frames(60);
    await t.page.reload(); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "boots again", 120000)) return;
    const rl = await g(`(() => { const h = ctx.realestate.registry.get(${I}); return { own: ctx.realestate.owns(${I}), town: h && h.town, listed: ctx.realestate.registry.listFor("midwood").some(x => x.id === ${I}), raw: JSON.parse(localStorage.lulu3dSave).f.realestate.owned[${I}].town, decor: ctx.realestate.debug.S.decor[${I}], start: (ctx.home && ctx.home.startAt || {}).key }; })()`);
    t.check("after a reload: hers, furnished as she left it, her days start there", rl.own && rl.town === "midwood" && rl.listed && rl.decor && rl.decor.door === "sky" && (rl.start === id || rl.start === undefined), J(rl));
    t.check("…and saved so that a page from before the building leaves it alone", rl.raw !== "midwood", rl.raw);
    if (!await town()) return;
    const sale = await g(`(() => { const c = L3.wallet.coins, q = ctx.realestate.debug.PP ? 0 : 0, r = ctx.realestate.sell(${I}); return { got: L3.wallet.coins - c, own: ctx.realestate.owns(${I}), r: !!r }; })()`);
    t.check("she sells it: less than she paid", sale.r && !sale.own && sale.got > 0 && sale.got < own.paid, J([sale, own.paid]));

    // ── golden rule 5 ──
    const sim = await g(`Promise.all([import("./js/features/realestate/market.js"), import("./js/features/realestate/data.js"), import("./js/features/realestate/flats.js")]).then(([M, D, F]) => { const d0 = M.today(); let worst = 1e9, low = 1, n = 0; for (const id of F.free()) { const r = F.flatRec(id); let lo = 1e9, hi = 0; for (let d = 0; d < 400; d++) { const v = M.valueOf(r, d0 + d); lo = Math.min(lo, v); hi = Math.max(hi, v); } const back = hi - Math.round(hi * D.SALE.fee); worst = Math.min(worst, lo - back); low = Math.min(low, (lo - back) / lo); n++; } return { n, worst, pct: +(low * 100).toFixed(2) }; })`);
    t.check(`💰 bought at its lowest, sold at its highest, 400 days, all ${sim.n} apartments: every one loses (at least ${sim.worst} coins, ${sim.pct} %)`, sim.worst > 0, J(sim)); t.log && t.log(J(sim));
    const ten = await g(`Promise.all([import("./js/features/realestate/rent.js"), import("./js/features/realestate/flats.js")]).then(([R, F]) => { const id = F.flatsFor()[0].id; ctx.realestate.debug.buyNow(id); let got = null; try { got = R.findTenant ? R.findTenant(id) : null; } catch (e) { got = String(e); } const rent = ctx.realestate.debug.S.rent[id] || null; ctx.realestate.sell(id); return { got: got && got.ok ? "tenant" : got, rent }; })`);
    t.check("no rent out of an apartment (the board says no)", ten.got !== "tenant" && !(ten.rent && ten.rent.tenant), J(ten));

    // ── given ──
    const gv = await g(`(async () => { const c = L3.wallet.coins, a = await ctx.apartments.give(), c1 = L3.wallet.coins, b = await ctx.apartments.give(), both = await Promise.all([ctx.apartments.give(), ctx.apartments.give()]); const id = a.id, h = ctx.realestate.registry.get(id); return { a, b, same: both.every(x => x.id === id), cost: c - c1, again: c1 - L3.wallet.coins, rooms: h.rooms, n: ctx.realestate.owned().filter(x => x.gift).length, q: ctx.realestate.sell(id), after: L3.wallet.coins - c1, own: ctx.realestate.owns(id) }; })()`);
    t.check("given: three rooms, one coin; asked again the same one", gv.a.ok && gv.cost === 1 && gv.b.again && gv.b.id === gv.a.id && gv.same && gv.again === 0 && gv.rooms === 3 && gv.n === 1, J(gv));
    t.check("giving it up pays one coin", gv.after === 1 && !gv.own, J(gv.after));
    const cyc = await g(`(async () => { const c = L3.wallet.coins; for (let k = 0; k < 40; k++) { const a = await ctx.apartments.give(); if (!a.ok) return { bad: a }; ctx.realestate.sell(a.id); } return { d: L3.wallet.coins - c, left: ctx.realestate.owned().filter(x => x.gift).length }; })()`);
    t.check("💰 forty times round (back, given again): not one coin more, no second one", cyc.d === 0 && cyc.left === 0, J(cyc));
    const nw = await g(`(async () => { const R = ctx.realestate, id = "midwood:9010:2"; R.registry.claim(id, { town: "midwood", restored: true, reg: false, price: 0, paid: 0, address: "a house in Midwood" }); const adr = R.registry.get(id).address, worth = R.debug.S.owned[id] && (await import("./js/features/realestate/rent.js")).quote(id).net, a = await ctx.apartments.give(), n = R.owned().length; R.sell(id); return { a, n, worth, adr }; })()`);
    t.check("a new phone where only the relay remembers it: worth nothing, called by its name, and 'given' again means that one, not a second", nw.a.again && nw.a.id === "midwood:9010:2" && nw.n === 1 && nw.worth === 0 && /10B/.test(nw.adr), J(nw));
    // full
    const full = await g(`(async () => { const R = ctx.realestate, all = new Set(R.flats.free()); window.__src = { ownerOf: id => all.has(id) ? { name: "Kugel Kid #37" } : null, list: () => [...all].map(id => ({ id, name: "Kugel Kid #37" })) }; R.registry.addSource(window.__src); R.registry.changed({ id: null, why: "test" }); await new Promise(r => setTimeout(r, 700)); const top = R.flats.topNow(), free = R.flats.free().length, a = await ctx.apartments.give(); return { n: all.size, top, free, a, taken: all.has(a.id), listed: R.flats.flatsFor().length }; })()`);
    t.check(`every one of ${full.n} apartments taken: there's one more floor, and one for her`, full.top > 16 && full.free > 0 && full.a.ok && !full.taken && full.listed > 0, J(full));
    await t.frames(80); t.check("…and it stands on the roof, with the crane", await g(`!!ctx.scene.getObjectByName("ParkwayArmsMore")`)); await t.shot("grown");
    // another door
    const mv = await g(`(async () => { const S = ctx.realestate.debug.S, G = ctx.apartments.debug.GF, id = G.givenId(); S.decor[id] = { sofa: "pink", door: "mint" }; ctx.home.setStartAt({ town: "midwood", key: id, door: { x: 0, z: 0 }, face: 0, label: "x" }); const art = await import("./js/features/gallery/own.js"); art.S.own.push({ id: "test", k: "house:" + id }); const M = await import("./js/features/realestate/server.js"); const c = L3.wallet.coins; M.MOVE.fn(id, "taken"); for (let k = 0; k < 60 && (ctx.apartments.given === id || !ctx.apartments.given); k++) await new Promise(r => setTimeout(r, 200)); const to = ctx.apartments.given, a = art.S.own.find(x => x.id === "test"); const out = { from: id, to, decor: S.decor[to], old: !!S.decor[id], start: (ctx.home.startAt || {}).key, art: a && a.k, coins: L3.wallet.coins - c, n: ctx.realestate.owned().filter(x => x.gift).length, renum: G.S.renum }; art.S.own.splice(art.S.own.indexOf(a), 1); return out; })()`);
    t.check("somebody else has that one: she's behind another door with everything in it, no coins moved", mv.to && mv.to !== mv.from && mv.decor && mv.decor.sofa === "pink" && !mv.old && mv.start === mv.to && mv.art === "house:" + mv.to && mv.coins === 0 && mv.n === 1 && !!mv.renum, J(mv));
    if (!await go(0, 0)) return; await t.frames(10); await g(`(${RT}.hots.find(h => /super/.test(typeof h.label === "function" ? h.label() : h.label)).action(${RT}), true)`);
    t.check("…and the super says it, once, in passing", await until(`/changed the numbers on the doors/.test(document.body.textContent)`, "the super's line", 15000) && !(await g(`ctx.apartments.debug.GF.S.renum`)));
    await t.key("e"); await t.frames(20); await t.key("e"); await t.frames(20);

    // ── without the game ──
    { const p = await t.page.context().browser().newPage({ viewport: { width: 844, height: 390 } }); await p.route("**/3d/solo.html", r => r.fulfill({ contentType: "text/html", body: SOLO })); await p.goto(t.page.url().split("/3d/")[0] + "/3d/solo.html");
      await p.waitForFunction("window.__solo", null, { timeout: 120000 }).catch(() => 0); const S = await p.evaluate("window.__solo || null"); await p.close();
      t.check("her apartment, the lobby, a hallway and the cab on a page without the game: from the save alone", !!S && !S.err && S.her.id === "midwood:9011:4" && S.her.gift && S.calls > 20 && S.parts.every(Boolean) && !S.game, J(S)); }

    // ── the switch off ──
    const given = await g(`(__lulu3d.saveNow && __lulu3d.saveNow(), ctx.apartments.given)`); await t.frames(60);
    await t.page.goto(t.page.url().replace(/[?]test/, "?test&apartments=0")); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "boots with the switch off", 120000)) return;
    if (!await town()) return; await t.frames(60);
    const off = await g(`({ own: ctx.realestate.owns(${J(given)}), spot: !!(ctx.apartments && ctx.apartments.debug.spot()), pin: ctx.pins.list().some(p => p.name === "The Parkway Arms"), listed: ctx.realestate.listings().filter(r => r.apt).length })`);
    t.check("?apartments=0: no building, nothing for sale in it, and hers stays hers", off.own && !off.spot && !off.pin && off.listed === 0, J(off));
  },
};
