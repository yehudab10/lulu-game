// 🚓👯 A chase with a friend beside her (ci/chases): two real pages on the LOCAL relay. What the friend SEES of the host's chase, measured on the friend's
// screen: the cruisers, the one waiting up the road, the roadblock's cruisers, two of them spinning out, the helicopter coming, over her, gone. And nothing of it
// touches the friend: no stars, no hearts lost.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 23000 + (process.pid % 20000), Q0 = `&enable=party,law,streets,town,atmos,openworld,foot&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = `ctx.law._dbg`;
let relay = null;
module.exports = {
  name: "chasesfriends", fast: "real", viewport: { width: 844, height: 390 }, query: Q0,
  save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT); setWallCap(8 * 60000); const guests = [];
    try { await body(t, guests); } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } } relay.kill(); }
  },
};
async function body(t, guests) {
  const g = t.game, H = hostPage(t);
  await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`); if (!await H.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), uid = await g(`ctx.party.uid`);
  const A = await guestPage(t, "friend", { totalCoins: 700, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${uid}`, { width: 844, height: 390 }); guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "the friend joins", 240000)) return;
  // both on the highway, side by side, standing (nobody can drive off: held there)
  for (const [p, d] of [[H, 1.75], [A, 9]]) await p.L(`import("./js/core/ctx.js").then(m => { const ctx = m.ctx; ctx.traffic.config.enabled = false; ctx.traffic.clear(); const q = ctx.world.road.point(5200, ${d}, {}); window.__stay = true; m.hook("update", () => { if (!window.__stay) return; ctx.car.place(q.x, q.z, q.h); ctx.car.s = 5200; ctx.car.vx = ctx.car.vz = 0; const L = ctx.law._dbg.L; if (L.chase) { L.chase.bust = 0; L.chase.evade = 0; L.chase.k9T = L.chase.mslT = 99; } }); return true; })`);
  await H.frames(30); await A.frames(30); const hearts0 = await A.game(`ctx.G.hearts`);
  // what stands on the friend's screen near the host: police cars / the helicopter, by their shapes in the scene that are not hers
  await A.L(`import("./js/models.js").then(m => { const ctx = __lulu3d.ctx, name = o => { let f = ""; o.traverse(q => { if (!f && q.isMesh && q.material && q.material.name === "LightRed") f = "cop"; }); let r = null; o.traverse(q => { if (/^(Rotor|TailRotor)/.test(q.name)) r = 1; }); return r ? "heli" : f; };
    window.__see = () => ctx.scene.children.filter(o => o.visible && !ctx.traffic.cars.some(c => c.obj === o)).map(o => ({ k: name(o), x: o.position.x, y: o.position.y, z: o.position.z, h: o.rotation.y })).filter(q => q.k); return true; })`);
  const places = `(() => ({ u: ${D}.L.units.filter(u => u.car).map(u => ({ m: u.mode, post: !!u.post, x: u.car.x, z: u.car.z })), b: ctx.traffic.cars.filter(c => c.data && c.data.streetsBlock).map(c => ({ x: c.x, z: c.z })) }))()`;
  const near = (list, q, r = 1.5) => list.some(o => o.k === "cop" && Math.hypot(o.x - q.x, o.z - q.z) < r);
  // a chase, a cruiser waiting up the road, a roadblock: all within sight
  await g(`(ctx.law.hold(0), ${D}.L.grace = 0, ctx.law.startChase("SPEEDING", { heat: 3 }), import("./js/features/law/tactics.js").then(m => { m.TEAM.ahead = [90, 95]; m.post("k9"); }), import("./js/features/streets/heat.js").then(m => m.spawnRoadblock(130)), true)`);
  await H.until(`ctx.traffic.cars.some(c => c.data && c.data.streetsBlock) && ctx.law._dbg.L.units.some(u => u.post)`, "the host has both", 20000); await H.frames(90); await A.frames(60);
  const P = await g(places), S = await A.L(`__see()`), post = P.u.find(u => u.post);
  t.check("the friend sees the cruiser waiting up the road where it really stands", !!post && near(S, post), JSON.stringify([post, S.length]));
  t.check(`…and the roadblock's cruisers (${P.b.filter(b => near(S, b)).length} of ${P.b.length})`, P.b.length === 3 && P.b.every(b => near(S, b)), JSON.stringify([P.b, S.filter(q => q.k === "cop")]));
  t.check("…and the one behind her", P.u.some(u => u.m === "chase" && near(S, u, 8)), JSON.stringify(P.u)); await A.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "3d-chasesfriends-friend.png") }).catch(() => { });
  // …what stands across the road for her: the barricades and the spikes, where they stand
  const mine = await g(`(() => { const b = ctx.streets.debug.HEAT.blocks[0]; return b ? { bar: b.barriers.filter(q => q.state === "idle").map(q => [q.x, q.z]), sp: b.spikes ? [b.spikes.x, b.spikes.z] : null } : null; })()`);
  await A.until(`ctx.party.players && true`, "…", 5000); await A.frames(30);
  const his = await A.L(`(() => { const out = []; for (const o of __lulu3d.ctx.scene.children) if (o.visible && o.userData && o.userData.blockKind) out.push([o.userData.blockKind, o.position.x, o.position.z]); return out; })()`);
  const has = (k, p) => his.some(q => q[0] === k && Math.hypot(q[1] - p[0], q[2] - p[1]) < 0.5);
  t.check(`the friend sees the ${mine ? mine.bar.length : 0} barricades and the spike strip of the roadblock where they stand`, !!mine && mine.bar.length === 2 && mine.bar.every(p => has("barrier", p)) && !!mine.sp && has("spikes", mine.sp), JSON.stringify([mine, his]));
  // …and who is out there on foot: the officers by the roadblock, a dog on its way (law › partyOut)
  await g(`(${D}.spawnK9(), true)`); await H.until(`[...${D}.L.threats].some(q => q.kind === "k9" && q.obj)`, "a dog", 20000);
  const outs = `__lulu3d.ctx.scene.children.filter(o => o.visible && o.userData && o.userData.outKind).map(o => [o.userData.outKind, o.position.x, o.position.z])`;
  t.check("the friend sees the dog run", await A.until(`${outs}.some(o => o[0] === "lawK9")`, "the dog", 20000));
  const cops = await g(`ctx.streets.debug.HEAT.blocks[0].cops.map(c => [c.p.obj.position.x, c.p.obj.position.z])`), oh = await A.L(outs);
  t.check(`…and the ${cops.length} officers standing by the roadblock, where they stand`, cops.length === 2 && cops.every(c => oh.some(o => o[0] === "copPerson" && Math.hypot(o[1] - c[0], o[2] - c[1]) < 1.5)), JSON.stringify([cops, oh]));
  // two cruisers crash into each other: they spin on her friend's screen too
  await g(`(() => { const L = ${D}.L, U = L.units.filter(u => u.car && u.mode === "chase"), a = U[0]; window.__spin = a; a.car.hit = true; a.car.hitT = 0; a.car.vx = a.car.vz = 0; a.car.spinV = 5; return true; })()`);
  const hs = []; for (let i = 0; i < 6; i++) { await A.frames(6); const q = await g(`({ x: __spin.car.x, z: __spin.car.z })`), o = (await A.L(`__see()`)).filter(o => o.k === "cop").sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0]; if (o) hs.push(o.h); }
  t.check("a cruiser that spins out spins on the friend's screen too", hs.length > 3 && hs.slice(1).reduce((a, h, i) => a + Math.atan2(Math.sin(h - hs[i]), Math.cos(h - hs[i])), 0) > 0.8, JSON.stringify(hs.map(h => +h.toFixed(2))));
  // the helicopter
  await g(`(${D}.ensureChopper(), true)`); await H.until(`!!ctx.law._dbg.L.chopper`, "the helicopter", 30000); await H.frames(150); await A.until(`window.__see().some(o => o.k === "heli")`, "the friend sees the helicopter", 30000); await A.frames(60);
  const c = await g(`(() => { const o = ${D}.L.chopper; return { x: o.x, y: o.y, z: o.z }; })()`), e = (await A.L(`__see()`)).find(o => o.k === "heli");
  t.check("…over the same spot, up in the air", !!e && Math.hypot(e.x - c.x, e.z - c.z) < 15 && e.y > 14, JSON.stringify([c, e])); await A.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "3d-chasesfriends-heli.png") }).catch(() => { });
  // both chased at once: each has her own cops, sees the other's, and one ending leaves the other's alone
  await A.game(`(ctx.law.hold(0), ${D}.L.grace = 0, ctx.law.startChase("HONKING", { heat: 2 }), true)`); await A.frames(60); await H.frames(60);
  const hu = await g(`${D}.L.units.filter(u => u.car && u.mode === "chase").map(u => ({ x: u.car.x, z: u.car.z }))`), au = await A.game(`${D}.L.units.filter(u => u.car && u.mode === "chase").map(u => ({ x: u.car.x, z: u.car.z }))`);
  await t.L(`import("./js/features/law/cops.js").then(() => { const ctx = __lulu3d.ctx; window.__cops = () => ctx.scene.children.filter(o => { if (!o.visible || ctx.traffic.cars.some(c => c.obj === o)) return false; let f = 0; o.traverse(q => { if (q.isMesh && q.material && q.material.name === "LightRed") f = 1; }); return f; }).map(o => ({ k: "cop", x: o.position.x, z: o.position.z })); return true; })`);
  const onH = await t.L(`__cops()`), onA = await A.L(`__see()`);
  t.check(`both chased at once: she sees her friend's cruisers and the friend hers (${au.filter(u => near(onH, u, 9)).length} of ${au.length}, ${hu.filter(u => near(onA, u, 9)).length} of ${hu.length})`, au.length > 0 && hu.length > 0 && au.some(u => near(onH, u, 9)) && hu.some(u => near(onA, u, 9)), JSON.stringify([hu, au]));
  await A.game(`(ctx.law.handOver("ended"), true)`); await A.frames(20); t.check("the friend's chase over, hers goes on", await g(`ctx.law.chasing`) && await A.game(`!ctx.law.chasing`));
  await g(`(import("./js/features/law/cops.js").then(m => m.endChase("ended")), true)`);
  t.check("called off, it flies away and is gone on the friend's screen too", await A.until(`!window.__see().some(o => o.k === "heli")`, "gone", 60000));
  t.check("none of it is the friend's trouble: no stars, no heart lost", await A.game(`!ctx.law.chasing`) && await A.game(`ctx.G.hearts`) === hearts0);
}
