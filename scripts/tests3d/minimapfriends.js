// 🗺️ FRIENDS ON THE MINI-MAP (features/minimap) — three real pages in one party against the LOCAL relay: a friend in the same street is a dot in her colour
// with her name, where she really is; two friends in one car are one dot, and who sits in HER car, or whose car she sits in, is none; the group ends, so does the dot.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 27000 + (process.pid % 20000), Q0 = `&enable=party,foot,town,atmos,openworld,homes&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = "ctx.minimap.debug";
let relay = null;
module.exports = {
  name: "minimapfriends", fast: "real", viewport: { width: 1280, height: 720 }, query: Q0, save2d: { totalCoins: 500, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) { relay = await startRelay(PORT); setWallCap(6 * 60000); const guests = []; try { await body(t, guests); } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 500)); } finally { for (const g of guests) { t.check(`${g.label}: no page errors`, !g.errors.length, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { /* gone */ } } relay.kill(); } },
};
async function body(t, guests) {
  const g = t.game, H = hostPage(t);
  await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000); await g(`(ctx.party.hostRoam(), true)`);
  if (!await H.until(`ctx.party.activity && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`, "Free Roam", 120000)) return;
  await g(`(ctx.law.hold(99999), true)`); const code = await g(`ctx.party.code`);
  // (a computer: the folded map's button says L to keys, and stops the moment a finger touches the glass)
  const L = () => t.L(`(e => getComputedStyle(e).display !== "none" ? e.textContent : "")(document.querySelector("#minimap .mm-key"))`), key = () => t.L(`(window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" })), 0)`); await g(`(ctx.minimap.on = false)`); await key(); await H.until(`${D}.view().folded`, "folded", 20000); const l0 = await L();
  await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); const l1 = await t.L(`document.querySelector("#minimap .mm-key").textContent`); await t.frames(20); t.check("folded: it says L to keys, never to a finger", l0 === "L" && l1 === "" && await L() === "", JSON.stringify([l0, l1])); await key(); await g(`(ctx.minimap.on = true)`);
  const G = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Challah" }, `${Q0}&party=${code}&with=${await g(`ctx.party.uid`)}`); guests.push(G);
  if (!await H.until(`ctx.together.locateAll ? ctx.together.locateAll().length === 1 : ctx.party.members().length === 2`, "the friend is found", 120000)) return;
  const near = `(() => { const F = ${D}.seen.friends; if (!F.length) return null; const f = F[0], l = ctx.together.locate(f.uid); return { name: f.name, hex: f.hex, same: !!l && Math.hypot(l.x - f.x, l.z - f.z) < 25, drawn: ${D}.seen.drawn.friends, kind: f.kind }; })()`;
  t.check("the friend is on the map: her name, her colour, where she is", await H.until(`(q => q && q.drawn === 1 && q.same && q.name === __lulu3d.ctx.party.displayName(__lulu3d.ctx.party.members().find(u => u !== __lulu3d.ctx.party.uid)) && /^#/.test(q.hex))(${near})`, "a dot", 30000), JSON.stringify(await g(near))); await t.shot("friend");
  // ── a third: two of them in one car ──
  const J = JSON.stringify, G2 = await guestPage(t, "rider", { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${await g(`ctx.party.uid`)}`); guests.push(G2);
  const all = [H, G, G2], wheel = P => P.until(`(ctx.state === "playing" || (ctx.state === "footRun" && ctx.foot.phase === "walk" && (() => { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: ctx.foot.facing || 0 }); return true; })())) && ctx.state === "playing"`, "at the wheel", 60000);
  for (const P of [G, G2]) if (!await P.until(`ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state) && !ctx.party.joining`, "in the group", 180000)) return;
  await Promise.all(all.map(P => P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 9999, ctx.traffic.config.enabled = false, 1)`))); await Promise.all(all.map(wheel)); await Promise.all(all.map((P, i) => P.game(`(ctx.party._debug.place(1200 - ${i * 14}, ${i ? 1.75 : 5.25}, 0), 1)`)));
  const [u0, u1, u2] = await Promise.all(all.map(P => P.game(`ctx.party.uid`))), dots = `${D}.seen.friends.map(f => f.uid + ":" + f.n).sort().join()`, is = (P, w, what) => P.until(`${dots.replace("ctx.", "__lulu3d.ctx.")} === ${J(w)} && __lulu3d.${D}.seen.drawn.friends === ${w ? w.split(",").length : 0}`, what, 40000);
  t.check("three cars: two friends, two dots", await is(H, [u1 + ":1", u2 + ":1"].sort().join(), "two dots"), await g(dots));
  t.check("the third rides with the second", await G2.until(`(ctx.party.remoteCar(${J(u1)}) || {}).shown`, "sees the car", 60000) && await G2.game(`ctx.openworld.ride(${J(u1)})`) === "");
  t.check("…on my map their car is ONE dot, the driver's, with a 2", await is(H, u1 + ":2", "one dot"), await g(dots)); await g(`(ctx.party._debug.place(1130, 5.25, 0), 1)`);
  const who = await t.L(`import("./js/features/minimap/dots.js").then(m => m.shortName(__lulu3d.ctx.party.displayName(${J(u1)})))`); t.check("…with the driver's name (I stand 56 m behind them)", !!who && await H.until(`__lulu3d.${D}.seen.named.map(q => q.s).join() === ${J(who)}`, "the name", 20000), who + " / " + await g(`${D}.seen.named.map(q => q.s).join()`)); await t.shot("one-car");
  t.check("…on the driver's own map only I am, on the rider's too", await is(G, u0 + ":1", "the driver sees me") && await is(G2, u0 + ":1", "the rider sees me"), J([await G.game(dots), await G2.game(dots)]));
  await G2.game(`(ctx.openworld.hopOut({ moving: false }), 1)`); await G2.until(`!ctx.openworld.riding`, "out", 40000); t.check("she gets out: two dots again", await is(H, [u1 + ":1", u2 + ":1"].sort().join(), "two again"), await g(dots));
  t.check("I ride with her: she's under my arrow, no dot; the other one is there", await g(`ctx.openworld.ride(${J(u1)})`) === "" && await is(H, u2 + ":1", "the other only"), await g(dots)); await t.shot("riding");
  await g(`(ctx.party.leave ? ctx.party.leave() : 0, true)`); t.check("the group is over: no dot", await H.until(`!ctx.party.active && !${D}.seen.friends.length`, "gone", 30000));
}
