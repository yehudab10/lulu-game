// 🛎️ The TKA Hotel by JFK (features/hotel — roadmap 48 b):
//   • it stands with the airport (built when JFK is), west of Terminal 4½, inside the landside, clear of the kerb road
//   • the outside is cheap: ≤ 6 draw calls, ≤ 24k triangles; its walls are in the highway's chunks (the car + foot hit them)
//   • ✋ GO INTO THE TKA HOTEL on the red carpet → the lobby: the sunken lounge (she walks DOWN into it), the split-flap
//     board has rows and flips, the dates are there, a banquette is a seat; out = the same spot on the carpet
//   • ctx.hotel.comp() keeps a comp for the casino's hand-off; 📍 the pin is on the map
const W = require("../lib/qawatch.js");
module.exports = {
  name: "hotel",
  viewport: { width: 844, height: 390 },
  query: "&enable=airport,foot,atmos",
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await W.install(t);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.atmos && ctx.atmos.debug ? (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)) : 0, true)`);      // (a clear noon for the pictures; night at the end)
    await W.pause(t, false);        // (the test moves her into the landside: a declared teleport)
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    if (!await t.until(`__lulu3d.ctx.hotel.ready`, "the hotel stands with it", 20000)) return;

    // ── the outside: cheap, in the right place, solid ──
    const perf = await g(`ctx.hotel.debug.perf()`);
    t.check(`the outside is cheap: up close ${perf.calls} draw calls (≤ 6), ${perf.tris} triangles (≤ 12k); from the kerb's middle the far build: ${perf.farTris} triangles (≤ 3k); built in ${perf.ms} ms`, perf.calls <= 6 && perf.tris <= 12000 && perf.farCalls <= 6 && perf.farTris <= 3000, JSON.stringify(perf));
    const place = await g(`(() => { const all = ctx.hotel.debug.colliders(), cs = all.filter(c => c.kind !== "sign"); const signs = all.filter(c => c.kind === "sign").map(c => ctx.airport.debug.netDist(c.x, c.z).d); let rMin = 1e9, fMax = -1e9, fMin = 1e9, rMax = -1e9; for (const c of cs) { const q = ctx.airport.debug.local(c.x, c.z); rMin = Math.min(rMin, q.r); rMax = Math.max(rMax, q.r); fMax = Math.max(fMax, q.f); fMin = Math.min(fMin, q.f); } const inChunks = all.filter(c => { const ch = ctx.world.chunks.get(Math.floor(c.s / 200)); return ch && ch.colliders.includes(c); }).length; return { n: all.length, rMin: +rMin.toFixed(1), rMax: +rMax.toFixed(1), fMin: +fMin.toFixed(1), fMax: +fMax.toFixed(1), inChunks, signMin: +Math.min(...signs).toFixed(1) }; })()`);
    t.check(`its walls stand off the kerb road + the terminal, inside the fence (r ${place.rMin}…${place.rMax}, f ${place.fMin}…${place.fMax})`, place.rMin > 196 && place.rMax < 244 && place.fMax < -95.5 && place.fMin > -174.5, JSON.stringify(place));
    t.check(`the signs, the valet stand + the pay machine stand clear of the airport's roads (≥ ${place.signMin} m from a lane's centre)`, place.signMin >= 5.5, JSON.stringify(place));
    t.check(`its ${place.n} walls ride in the highway's chunks (${place.inChunks} there now)`, place.inChunks > place.n * 0.5, JSON.stringify(place));

    // ── the pictures (a fixed camera at the kerb: the front, the plane, the guest wing's rooftop pool) ──
    await g(`(window.__hcam0 = ctx.states.playing.camera, document.body.classList.add("hotel-shot"), document.head.insertAdjacentHTML("beforeend", "<style id=hshot>body.hotel-shot #hud, body.hotel-shot #touch { visibility: hidden !important; }</style>"), true)`);
    for (const [name, [cx, cz, cy], [lx, lz, ly]] of [["outside-front", [-4, -48, 6], [-4, 0, 6]], ["outside-plane", [-62, -32, 5], [-36, -6, 3]], ["outside-pool", [-14, 80, 34], [-14, 45, 22]]]) {
      await g(`(ctx.states.playing.camera = () => { const a = ctx.hotel.at(${cx}, ${cz}), b = ctx.hotel.at(${lx}, ${lz}); ctx.camera.position.set(a.x, ${cy}, a.z); ctx.camera.lookAt(b.x, ${ly}, b.z); return true; }, true)`);
      await t.frames(20);
      await t.shot(name);
    }
    await g(`(ctx.hotel.debug.LOD.force = "far", ctx.states.playing.camera = () => { const a = ctx.hotel.at(60, -60), b = ctx.hotel.at(-10, 0); ctx.camera.position.set(a.x, 9, a.z); ctx.camera.lookAt(b.x, 6, b.z); return true; }, true)`);
    await t.frames(20);
    await t.shot("outside-far");
    await g(`(ctx.hotel.debug.LOD.force = null, ctx.states.playing.camera = window.__hcam0, document.body.classList.remove("hotel-shot"), true)`);

    // ── out on foot at the kerb ──
    await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot at the kerb", 30000)) return;
    await t.frames(30);
    const stand = (x, z, lx, lz, pitch = 0.12) => g(`(() => { const a = ctx.hotel.at(${x}, ${z}), b = ctx.hotel.at(${lx}, ${lz}); const F = ctx.foot.debug.F; F.pos.set(a.x, 0.05, a.z); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); const yaw = Math.atan2(b.x - a.x, b.z - a.z); ctx.foot.obj.rotation.y = yaw; ctx.cam.free.yaw = yaw; ctx.cam.free.pitch = ${pitch}; ctx.cam.snap(); return true; })()`);

    // ── the walls are solid: walking into the glass stops her ──
    await stand(8, -16, 8, 0);
    const before = await g(`ctx.hotel.debug.local(ctx.foot.pos.x, ctx.foot.pos.z)`);
    await t.stick(0, -1); await t.frames(90); await t.stick(0, 0);
    const after = await g(`ctx.hotel.debug.local(ctx.foot.pos.x, ctx.foot.pos.z)`);
    t.check(`walking at the glass front, she stops outside it (z ${before.z.toFixed(1)} → ${after.z.toFixed(1)}, the glass foot ≈ −11)`, after.z < -10.2, JSON.stringify({ before, after }));

    // ── 🆘 I'm stuck knows it: stuck INSIDE the head house's walls → out on clear ground nearby ──
    await g(`(() => { const a = ctx.hotel.at(0, -2); const F = ctx.foot.debug.F; F.pos.set(a.x, 0.05, a.z); F.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F.pos); ctx.unstuck.debug.U.last = -1e9; ctx.unstuck.debug.U.autoLast = -1e9; return true; })()`);
    await g(`(ctx.unstuck.now({}), true)`);
    await t.frames(40);
    const un = await g(`(() => { const F = ctx.foot.debug.F, q = ctx.hotel.debug.local(F.pos.x, F.pos.z); return { why: ctx.unstuck.normal(F.pos.x, F.pos.z, "foot"), x: +q.x.toFixed(1), z: +q.z.toFixed(1), inside: ctx.airport.inside }; })()`);
    const outOfIt = un.z < -11 || un.z > 9.2 || Math.abs(un.x) > 18.6;
    t.check(`🆘 stuck inside the hotel's shell → out on clear ground (hotel-local ${un.x}, ${un.z})`, un.why == null && outOfIt && Math.hypot(un.x, un.z + 2) < 90, JSON.stringify(un));
    // (red now and then: a gap behind the glass counted as open ground. Every spot in there is asked, not the one she was put down on)
    const gaps = await g(`(() => { const out = []; for (let x = -17; x <= 17; x += 0.2) for (let z = -11; z <= 8.4; z += 0.2) { if (z < -10.0 - 1.2 * (1 - (x / 18) ** 2)) continue; const p = ctx.hotel.at(x, z); if (ctx.unstuck.normal(p.x, p.z, "foot") == null) out.push([+x.toFixed(1), +z.toFixed(1)]); } return out; })()`);
    t.check("no spot inside the shell counts as open ground", gaps.length === 0, JSON.stringify({ n: gaps.length, at: gaps.slice(0, 6) }));
    // ── the door ──
    const door = await g(`ctx.hotel.debug.H.door`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
    await t.frames(6);
    const l = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    t.check(`✋ on the red carpet: ${l}`, /TKA HOTEL/.test(l));
    // …and whichever way she looks there, the lens stays out of the glass front (it leans out over her: looking away from the door was one flat wall)
    { const H = "ctx.hotel.debug", in0 = []; for (let q = 0; q < 8; q++) { await g(`(ctx.cam.free.yaw = ${q} * Math.PI / 4, ctx.cam.free.pitch = 0.3, true)`); await t.frames(14);
        const c = await g(`(() => { const c = ctx.camera.position, L = ${H}.local ? ${H}.local(c.x, c.z) : null; return L ? { x: L.x, y: c.y, z: L.z } : null; })()`); if (!c || (Math.abs(c.x) < 18 && c.z > -11.7 + 1.2 * (c.x / 18) ** 2 - 2.2 * c.y / 8 && c.z < 9)) in0.push([q, c]); }
      t.check("looking all round at the hotel's door, the lens is never inside the glass", in0.length === 0, JSON.stringify(in0)); }
    await t.tap(0);
    const inn = await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "inside the lobby", 60000);
    t.check("…in: the TKA lobby", inn);
    if (!inn) return;
    await t.frames(40);
    await t.shot("lobby-in");
    { const dc = await g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); const rt = __interiors.room; r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      console.log("  per person meshes:", JSON.stringify(await g(`__interiors.room.people.map(q => { let n = 0; q.p.obj.traverse(o => { if (o.isMesh && o.visible) n++; }); return q.id + ":" + n; })`)), "shadow:", await g(`ctx.renderer.shadowMap.enabled`), "lights:", await g(`(() => { let n = 0; __interiors.room.set.scene.traverse(o => { if (o.isLight && o.castShadow) n++; }); return n; })()`));
      t.check(`the lobby draws in ${dc.calls} calls, ${dc.tris} triangles (≤ 130 calls, ≤ 150k)`, dc.calls <= 130 && dc.tris <= 150000, JSON.stringify(dc)); }
    // (a wider look over the lounge from beside the desk, for the report)
    await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(3.2, 0, 1.2); r.lulu.obj.rotation.y = Math.PI + 0.35; ctx.cam.free.yaw = Math.PI + 0.35; ctx.cam.free.pitch = 0.32; return true; })()`);
    await t.frames(30);
    await t.shot("lobby-over");
    const lob = await g(`(() => { const r = __interiors.room, D = r.data; return { rows: D.board.rows.length, first: D.board.rows[0] && D.board.rows[0][0], dates: (D.couples || []).length, seats: (r.data.usables || []).length, hots: r.hots.map(h => h.id) }; })()`);
    t.check(`the split-flap board has ${lob.rows} rows (first: ${lob.first})`, lob.rows === 6);
    t.check(`four couples on dates at the tulip tables`, lob.dates === 4);
    t.check(`the desk, the bar, the board and the tubes are ✋ spots (${lob.hots.join(", ")})`, ["desk", "bar", "board", "tubeRooms", "tubeTerm"].every(k => lob.hots.includes(k)));
    // the board flips on its own (≈ every 26 s)
    const k0 = await g(`__interiors.room.data.slot`);
    await t.until(`__interiors.room.data.slot > ${k0}`, "the board flips", 60000);
    const flipped = await t.until(`!__interiors.room.data.board.flipping`, "…and settles", 20000);
    t.check("the board flipped to new rows and settled", flipped && await g(`__interiors.room.data.slot > ${k0}`));
    // down into the sunken lounge (the floor is lower in the pit)
    await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(0, 0, -1.2); r.lulu.obj.rotation.y = Math.PI; return true; })()`);
    await t.stick(0, -1); await t.frames(70); await t.stick(0, 0);
    const pit = await g(`(() => { const o = __interiors.room.lulu.obj.position; return { y: +o.y.toFixed(2), z: +o.z.toFixed(2) }; })()`);
    t.check(`she walks down the steps into the sunken lounge (y ${pit.y} at z ${pit.z})`, pit.y < -0.3 && pit.z < -3.4, JSON.stringify(pit));
    // sit on a banquette (features/usables)
    const sat = await g(`(() => { const r = __interiors.room, u = (r.data.usables || []).find(u => u.id === "bqFL"); if (!u) return "no seat"; ctx.usables.use(r, u); return !!r.data.sitting; })()`);
    t.check(`a banquette is a seat: she sits (${sat})`, sat === true);
    await t.frames(40);
    // 👀 people-watching: sat down, the camera turns to the couples' tables (rt.focusAt), and lets go when she stands
    const watch = await g(`(() => { const r = __interiors.room; return { on: !!r.data.watching, at: !!r.focusAt && r.focusAt === r.data.watchAt }; })()`);
    t.check(`sat in the lounge she's people-watching: the camera turns to a couple's table`, watch.on && watch.at, JSON.stringify(watch));
    await t.shot("lobby-lounge");
    await g(`(() => { const r = __interiors.room; if (r.data.sitting && ctx.usables.standUp) ctx.usables.standUp(r); return true; })()`);
    await t.frames(10);
    const unwatch = await g(`(() => { const r = __interiors.room; return !r.data.watching && !r.focusAt; })()`);
    t.check(`standing up hands the camera back`, unwatch === true);

    // ── 🛏️ a stay: check in at the desk (paid), up the tube to her room, the robe, room service, sleep till morning ──
    await g(`(ctx.hotel.debug.SAVE.stay = null, ctx.hotel.debug.SAVE.comps.length = 0, true)`);
    const coins0 = await g(`ctx.hotel.debug.wallet()`);
    await g(`(ctx.hotel.debug.wallet(1000), true)`);
    const booked = await g(`(() => { const r = ctx.hotel.debug.stays.checkIn({ suite: false }); return { ok: r.ok, room: r.stay && r.stay.room, coins: ctx.hotel.debug.wallet() }; })()`);
    t.check(`a room for the night: paid 180 from the wallet (room ${booked.room}, ${booked.coins} left)`, booked.ok && booked.coins === 820, JSON.stringify(booked));
    t.check("…a second booking while one is on isn't taken", await g(`ctx.hotel.debug.stays.checkIn({}).why === "booked"`));
    await g(`(() => { const r = __interiors.room; return r.data.goRoom(r); })()`);
    await t.until(`__interiors.room.data.inRoom`, "up the tube to her room", 20000);
    await t.frames(30);
    const inRoom = await g(`(() => { const r = __interiors.room, o = r.lulu.obj.position; return { x: +o.x.toFixed(1), z: +o.z.toFixed(1), b: r.bounds.x0 }; })()`);
    t.check(`…in her room (x ${inRoom.x}, the room's walls now hold her)`, inRoom.x > 40 && inRoom.b > 40, JSON.stringify(inRoom));
    await t.shot("room-in");
    const use = id => g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "${id}"); if (!h) return "no " + "${id}"; h.action(r, h); return true; })()`);
    await use("robe");
    t.check("✋ the robe: she wears it", await g(`!!__interiors.room.data.robeOn && ctx.hotel.stay().robe === true`));
    await use("view");
    t.check("✋ the window: the plane-watching view + a real jet on its way", await g(`!!(__interiors.room.data.watch && __interiors.room.data.field && __interiors.room.data.field.pass)`));
    await g(`(() => { const r = __interiors.room; r.data.watch && ctx.hotel.debug.view.watch(r, false); return true; })()`);
    await t.frames(30);
    await t.shot("room-robe");
    // room service (the menu: the first item)
    const rs = g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "phone"); h.action(r, h); return true; })()`);
    await rs;
    await t.until(`__lulu3d.ctx.dialogOpen`, "the room-service menu", 10000);
    await t.frames(30);
    await t.click(/pancakes/i); await t.frames(3); if (await g(`ctx.dialogOpen`)) await t.click(/pancakes/i);      // (the first tap finishes the typing)
    await t.until(`!!(__interiors.room.data.manny && __interiors.room.data.manny.p.obj.visible)`, "Manny wheels it in", 20000);
    t.check("📞 room service: Manny brings it", await g(`ctx.hotel.stay().rs === 1`));
    // …the cart really rolls in with the pancake stack, the dome comes off, and she eats (the stack gets smaller)
    await t.frames(150);
    const svc = await g(`(() => { const D = __interiors.room.data, C = D.svc; if (!C) return { none: true }; const f = C.food[D.svcDish]; return { cart: C.g.visible, rolled: D.svcRoll, dome: C.dome.visible, bites: D.svcBites, left: (f.userData.layers || []).filter(l => l.visible).length }; })()`);
    t.check(`…the cart rolls in, the dome comes off, she eats: the stack gets smaller (${JSON.stringify(svc)})`, svc.cart && svc.rolled >= 1 && !svc.dome && svc.bites >= 1 && svc.left < 5, JSON.stringify(svc));
    await t.shot("room-service");
    // 🛏️ lying on the bed: a framed camera (low 3/4 toward the window), she's solid
    const bed = await g(`(() => { const r = __interiors.room, u = (r.data.usables || []).find(u => u.id === "roomBed"); if (!u) return "no bed"; ctx.usables.use(r, u); return !!r.data.sitting; })()`);
    await t.frames(60);
    const bedCam = await g(`(() => { const r = __interiors.room, c = r.set.camera.position, o = r.lulu.obj.position; return { on: r.data.lieK > 0.5, d: +Math.hypot(c.x - o.x, c.z - o.z).toFixed(2), y: +(c.y - o.y).toFixed(2) }; })()`);
    t.check(`she lies on the bed (${bed}); she's really lying (tipped back onto the mattress), the camera stands back (${JSON.stringify(bedCam)})`, bed === true && bedCam.on && bedCam.d > 1.4 && bedCam.y < 3.2, JSON.stringify(bedCam));
    const knee = await g(`(() => { const o = __interiors.room.lulu.obj, B = {}; o.traverse(b => { if (b.isBone && !B[b.name]) B[b.name] = b; }); const at = n => { const v = o.position.clone(); B[n].getWorldPosition(v); return v.y; }; return B.ShinL ? +(at("ShinL") - at("ThighL")).toFixed(2) : null; })()`);
    t.check("…with her legs straight on the mattress, no knees up in the air", knee != null && knee < 0.12, String(knee));
    await t.shot("room-bed");
    await g(`(() => { const r = __interiors.room; if (r.data.sitting && ctx.usables.standUp) ctx.usables.standUp(r); return true; })()`);
    await t.frames(10);
    // sleep till morning
    await use("sleep");
    await t.until(`__interiors.room.data.morning === true`, "morning", 20000);
    t.check("😴 she sleeps till morning: sunrise in the window", await g(`ctx.hotel.stay().slept === 1`));
    await t.frames(40);
    await t.shot("room-morning");
    await use("roomDoor");
    await t.until(`!__interiors.room.data.inRoom`, "out to the corridor", 20000);
    t.check("🚇 out in the guest wing's corridor, the robe left in the room", await g(`(() => { const D = __interiors.room.data; return D.inTube === "rooms" && !D.robeOn; })()`));
    // 🏊 the rooftop pool: up the lift, into the water, a lounger, back down
    await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "wingLift"); h.action(r, h); return true; })()`);
    await t.until(`__interiors.room.data.atPool`, "up the lift to the pool", 20000);
    await t.frames(20);
    const deck = await g(`(() => { const r = __interiors.room; return { x: +r.lulu.obj.position.x.toFixed(1), b: r.bounds.x1 }; })()`);
    t.check(`🛗 up on the rooftop pool's deck (x ${deck.x})`, deck.x < -40 && deck.b < -30, JSON.stringify(deck));
    await t.shot("pool-deck");
    await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(-50, 0, 0.4); r.lulu.obj.rotation.y = Math.PI; ctx.cam.free.yaw = Math.PI; return true; })()`);
    await t.stick(0, -1);
    await t.frames(24);
    await t.stick(0, 0);
    await t.frames(10);
    const swim = await g(`(() => { const r = __interiors.room, o = r.lulu.obj.position; return { y: +o.y.toFixed(2), z: +o.z.toFixed(2), swam: !!r.data.swam }; })()`);
    t.check(`🏊 she walks into the pool and swims (y ${swim.y})`, swim.y < -0.5 && swim.swam, JSON.stringify(swim));
    t.check("…rings spread on the water where she moves", await g(`(__interiors.room.data.rings || []).some(R => R.m.visible)`));
    await t.shot("pool-swim");
    await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "poolLift" && h.x < -30); h.action(r, h); return true; })()`);
    await t.until(`!__interiors.room.data.atPool`, "back down", 20000);
    t.check("🛗 back down in the guest wing", await g(`__interiors.room.data.inTube === "rooms"`));
    // a comp from the casino: checked in for free
    await g(`(ctx.hotel.debug.stays.checkOut(), ctx.hotel.comp({ nights: 2, suite: true, from: "casino" }), true)`);
    const c1 = await g(`ctx.hotel.debug.wallet()`);
    const comp = await g(`(() => { const r = ctx.hotel.debug.stays.checkIn({ comp: true }); return { ok: r.ok, suite: r.stay && r.stay.suite, room: r.stay && r.stay.room, hours: r.stay && Math.round((r.stay.until - Date.now()) / 3600000), comps: ctx.hotel.comps().length, coins: ctx.hotel.debug.wallet() }; })()`);
    t.check(`🎁 a casino comp checks her into the suite for free (${comp.room}, ${comp.hours} h, coins ${c1} → ${comp.coins})`, comp.ok && comp.suite && comp.room === 1962 && comp.comps === 0 && comp.coins === c1 && comp.hours > 24, JSON.stringify(comp));
    await g(`(ctx.hotel.debug.stays.checkOut(), ctx.hotel.debug.wallet(${coins0}), true)`);
    await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
    await t.frames(10);
    const back = await g(`(() => { const p = ctx.foot.pos; return { d: +Math.hypot(p.x - ${door.x}, p.z - ${door.z}).toFixed(1), inside: ctx.airport.inside }; })()`);
    t.check(`…out: the red carpet (${back.d} m), still on the landside`, back.d < 3 && back.inside, JSON.stringify(back));

    // ── 🚇 the tube to Terminal 4½ and back (the terminal's public enter + addBuilder; nothing of the airport edited) ──
    await g(`ctx.hotel.enter()`);
    if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "back in the lobby", 60000)) {
      await t.frames(10);
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "tubeTerm"); h.action(r, h); return true; })()`);
      await t.until(`__interiors.room.data.inTube === "terminal"`, "in the terminal tube", 10000);
      await t.frames(70);
      // (walked to the far end: the glow is the terminal)
      await g(`(() => { const r = __interiors.room; r.lulu.obj.position.z = r.bounds.z0 + 0.2; return true; })()`);
      const term = await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "terminal"`, "through the tube into the terminal hall", 60000);
      t.check("🚇 the lobby's left tube walks her into Terminal 4½", term);
      if (term) {
        await t.frames(20);
        const th = await g(`(() => { const h = __interiors.room.hots.find(h => h.id === "tkaTube"); return h ? h.label : null; })()`);
        t.check(`…and in the hall a way back: ${th}`, /TKA Hotel/.test(th || ""));
        await t.shot("terminal-tube");
        await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "tkaTube"); h.action(r, h); return true; })()`);
        const back2 = await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "back through the tube into the lobby", 60000);
        t.check("🚇 …and back: at the far end of the tube, walking to the lobby", back2 && await g(`__interiors.room.data.inTube === "terminal"`));
        await g(`(__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "out on the carpet", 30000);
        await t.frames(10);
      }
    }
    // ── ✈️ the plane on the plaza: up its air stairs → the Kugelstellation lounge ──
    const st = await g(`ctx.hotel.debug.H.stairs`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${st.x}, 0.05, ${st.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
    await t.frames(6);
    const pl = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    t.check(`✋ at the plane's stairs: ${pl}`, /KUGELSTELLATION/.test(pl));
    await g(`ctx.hotel.board()`);
    const aboard = await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelPlane"`, "aboard the plane", 60000);
    t.check("…aboard: the Kugelstellation lounge", aboard);
    if (aboard) {
      await t.frames(30);
      await t.shot("plane-in");
      const c0 = await g(`ctx.hotel.debug.wallet(50)`);
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "planeBar"); r.use(h); return true; })()`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "Lou asks", 10000);
      await t.frames(30);
      await t.click(/egg cream/); await t.frames(3); if (await g(`ctx.dialogOpen`)) await t.click(/egg cream/);
      await t.frames(20);
      t.check(`🥛 an egg cream at Lou's bar: 3 coins (${c0} → ${await g(`ctx.hotel.debug.wallet()`)})`, await g(`ctx.hotel.debug.wallet()`) === c0 - 3);
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back down the stairs", 30000);
    }
    // ── the casino's hand-off + the map ──
    // ── 🚗 the valet + the self-park lot (her own car, really moved) ──
    await g(`ctx.hotel.debug.wallet(100)`);
    const vp = await g(`(() => { const F = ctx.foot.debug.F, c = F.car && F.car.stub, p = ctx.hotel.at(4.6, -25.1); if (!c) return null; F.pos.set(p.x, 0.05, p.z); ctx.foot.obj.position.copy(F.pos); return { car: ctx.hotel.debug.local(c.x, c.z) }; })()`);
    if (vp) {
      await t.frames(6);
      const vl = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      t.check(`✋ at the valet stand: ${vl}`, /VALET MY CAR/.test(vl));
      const vh = await g(`ctx.hotel.debug.valetH()`);
      t.check(`…the valet is about as tall as she is (${JSON.stringify(vh)})`, !vh || (vh.hp > vh.hl * 0.9 && vh.hp < vh.hl * 1.3), JSON.stringify(vh));
      await t.tap(0); await t.frames(10);
      const lot = await g(`(() => { const c = ctx.foot.debug.F.car.stub; return { at: ctx.hotel.debug.local(c.x, c.z), coins: ctx.hotel.debug.wallet() }; })()`);
      t.check(`…the valet drives her car to the self-park lot (hotel-local ${lot.at.x.toFixed(0)}, ${lot.at.z.toFixed(0)}; 100 → ${lot.coins})`, lot.at.x < -36 && lot.at.z < -28 && lot.coins === 75, JSON.stringify(lot));
      // a guest whose car is valeted can still ask for another of her cars (the spot doesn't vanish)
      const bs = await g(`(() => { const H = ctx.hotel, st = H.stay; H.stay = () => ({ from: "paid" }); const F = ctx.foot.debug.F, o = F.pos.clone(), p = H.at(4.6 + 1.6, -24.2 - 0.9);
        F.pos.set(p.x, 0.05, p.z); ctx.foot.obj.position.copy(F.pos); const r = !!H.debug.valet.spots()[2].pos(); F.pos.copy(o); ctx.foot.obj.position.copy(o); H.stay = st; return r; })()`);
      t.check("…a guest with her car valeted still gets ✋ BRING ONE OF MY CARS", bs);
      await t.frames(4);
      const bl = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      t.check(`✋ ${bl}`, /GET MY CAR BACK/.test(bl));
      await t.tap(0); await t.frames(10);
      const kerb = await g(`(() => { const c = ctx.foot.debug.F.car.stub; return ctx.hotel.debug.local(c.x, c.z); })()`);
      t.check(`…and brings it round to the kerb by the carpet (${kerb.x.toFixed(0)}, ${kerb.z.toFixed(0)})`, Math.abs(kerb.x - 6) < 2 && Math.abs(kerb.z + 28.4) < 2, JSON.stringify(kerb));
      t.check("…and she can get in and drive it", await g(`ctx.foot.debug.getIn()`));
      await t.until(`__lulu3d.state === "playing"`, "driving again", 20000);
      // the pictures: the valet stand + the signs (a fixed camera)
      await g(`(window.__hcam0 = ctx.states.playing.camera, document.body.classList.add("hotel-shot"), true)`);
      for (const [name, [cx, cz, cy], [lx, lz, ly]] of [["valet", [18, -40, 3.2], [3, -24, 1.6]], ["sign-passed", [26, -36, 2.4], [16, -25.6, 2.2]], ["selfpark", [-28, -14, 7], [-45, -45, 1]]]) {
        await g(`(ctx.states.playing.camera = () => { const a = ctx.hotel.at(${cx}, ${cz}), b = ctx.hotel.at(${lx}, ${lz}); ctx.camera.position.set(a.x, ${cy}, a.z); ctx.camera.lookAt(b.x, ${ly}, b.z); return true; }, true)`);
        await t.frames(20);
        await t.shot(name);
      }
      await g(`(ctx.states.playing.camera = window.__hcam0, document.body.classList.remove("hotel-shot"), true)`);
    }
    t.check("📍 the hotel is on the map", await g(`!!(ctx.pins && ctx.pins.get && ctx.pins.get("jfk:hotel"))`));
    // ── 🌙 at night: the glass glows (lit windows), the lobby's great window shows the airfield after dark ──
    if (await g(`!!(ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time)`)) {
      await g(`(ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), true)`);
      const dark = await t.until(`__lulu3d.ctx.atmos.night > 0.5`, "night falls", 30000);
      if (!dark) console.log("   atmos", JSON.stringify(await g(`(() => { const i = ctx.atmos.info(); return { night: i.night, w: i.w, phase: i.phase, clock: i.clock, mode: i.mode, active: i.active }; })()`)));
      if (await g(`L3.state === "playing"`)) {
        await g(`(window.__hcam0 = ctx.states.playing.camera, document.body.classList.add("hotel-shot"), ctx.hotel.debug.LOD.force = "near", ctx.states.playing.camera = () => { const a = ctx.hotel.at(-4, -48), b = ctx.hotel.at(-4, 0); ctx.camera.position.set(a.x, 6, a.z); ctx.camera.lookAt(b.x, 6, b.z); return true; }, true)`);
        await t.frames(20);
        t.check("🌙 at night the hotel's glass glows", await g(`ctx.hotel.debug.H.mats.glass.emissiveIntensity > 0.4`));
        await t.shot("outside-night");
        await g(`(ctx.states.playing.camera = window.__hcam0, document.body.classList.remove("hotel-shot"), ctx.hotel.debug.LOD.force = null, true)`);
      }
      await g(`ctx.hotel.enter()`);
      if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "the lobby at night", 60000)) {
        await t.frames(40);
        t.check("🌙 …and the lobby's window shows the airfield at night", await g(`__interiors.room.data.night === true`));
        await t.shot("lobby-night");
        await g(`(__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, "out again", 30000);
      }
      await g(`(ctx.atmos.debug.freeze(false), ctx.atmos.debug.time("noon"), true)`);
    }
  },
};
