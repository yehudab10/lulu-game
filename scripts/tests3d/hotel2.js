// 🛎️ The TKA Hotel, round 2 (ci/hotel2 — the owner 2026-12-06: walkable tubes, bigger inside, planes you can really watch,
// a reason to take a room):
//   • the budget: the lobby, a tube, her room on a phone — draw calls + triangles (nothing heavy on LOW)
//   • the mezzanine: up the stairs to the balcony, every ✋ up there; the footbridge
//   • a tube walked end to end with the camera always inside the oval (and turned sideways: still inside)
//   • at her room's window a real plane is in the camera's view within a few seconds; the spotter's card ticks
//   • the lobby's floor window + the pool deck show the same airfield
//   • a day room: 60, a nap = a shorter Rested, her day isn't over; one a real day
//   • the desk's card shows what a room does, and fits a phone upright + sideways
//   • no coins come out anywhere
const W = require("../lib/qawatch.js");
module.exports = {
  name: "hotel2",
  viewport: { width: 844, height: 390 },
  query: "&enable=airport,foot,atmos",
  save2d: { totalCoins: 400, cruiseUnlocked: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await W.install(t);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.atmos && ctx.atmos.debug ? (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)) : 0, true)`);
    await W.pause(t, false);
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    if (!await t.until(`__lulu3d.ctx.hotel.ready`, "the hotel stands with it", 20000)) return;
    await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot at the kerb", 30000)) return;
    await g(`(ctx.hotel.debug.SAVE.stay = null, ctx.hotel.debug.SAVE.dayRoom = null, ctx.hotel.debug.SAVE.spot = { seen: [], done: 0 }, ctx.hotel.debug.wallet(1000), true)`);
    await g(`ctx.hotel.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "in the lobby", 60000)) return;
    await t.frames(30);
    // (every coin she has, all along: nothing in the hotel pays out)
    let coinMax = await g(`ctx.hotel.debug.wallet()`);
    const coins = async () => { const c = await g(`ctx.hotel.debug.wallet()`); if (c > coinMax) t.check(`no coins come out (${coinMax} → ${c})`, false); coinMax = c; return c; };
    const R = `__interiors.room`;
    const put = (x, y, z, yaw) => g(`(() => { const r = ${R}; r.lulu.obj.position.set(${x}, ${y}, ${z}); r.lulu.obj.rotation.y = ${yaw}; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${yaw}; ctx.cam.free.pitch = 0.15; } r.updateCamera(0, true); return true; })()`);
    const use = id => g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "${id}"); if (!h) return "no ${id}"; r.use(h); return true; })()`);
    const near = () => g(`(() => { const n = ${R}.near; return n ? n.id : null; })()`);
    const budget = () => g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); const rt = ${R}; r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true;
      const top = []; rt.set.scene.traverse(m => { if (m.isMesh && m.visible) { let v = true; for (let p = m.parent; p; p = p.parent) if (!p.visible) v = false; if (!v) return; const gg = m.geometry; const n = (gg.index ? gg.index.count : gg.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); top.push([m.name || m.type, Math.round(n)]); } }); top.sort((a, b) => b[1] - a[1]); o.top = top.slice(0, 6).map(x => x.join(":")).join(" "); return o; })()`);

    // ── 📏 the budget (a phone: ≤ 130 calls, ≤ 150k triangles in every zone; LOW draws no more) ──
    const b0 = await budget();
    t.check(`the lobby draws in ${b0.calls} calls, ${b0.tris} triangles (≤ 130, ≤ 150k)`, b0.calls <= 130 && b0.tris <= 150000, JSON.stringify(b0));

    // ── 🏛️ the mezzanine: up the right stair (the desk's side) to the balcony ──
    await put(13.5, 0, 7.6, Math.PI);
    await t.stick(0, -1); await t.frames(150); await t.stick(0, 0); await t.frames(5);
    const upR = await g(`(() => { const o = ${R}.lulu.obj.position; return { x: +o.x.toFixed(2), y: +o.y.toFixed(2), z: +o.z.toFixed(2) }; })()`);
    t.check(`🏛️ up the curved stair to the balcony (y ${upR.y} at z ${upR.z})`, upR.y > 3.4 && upR.z < 0, JSON.stringify(upR));
    await t.shot("mezzanine");
    // every ✋ up there answers where it stands
    const mz = await g(`${R}.hots.filter(h => /^(mz_|tube(Rooms|Term)|windowTable|window$)/.test(h.id)).map(h => ({ id: h.id, x: h.x, z: h.z }))`);
    const bad = [];
    for (const h of mz) {
      const y = 3.6;
      await put(h.x + (h.x > 13 ? -0.4 : h.x < -13 ? 0.4 : 0), y, h.z + (/window/.test(h.id) ? 0.3 : 0), 0);
      await t.frames(4);
      const n = await near();
      if (n !== h.id) bad.push(`${h.id}→${n}`);
    }
    t.check(`every ✋ up there is reachable + answers (${mz.length}: ${mz.map(h => h.id).join(", ")})`, mz.length >= 8 && !bad.length, bad.join(" "));
    // the museum: a line each
    const mline = await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "mz_pilot"); r.lulu.obj.position.set(h.x, 3.6, h.z); h.action(r, h); return r.bubbles.list.length > 0; })()`);
    t.check("🖼️ the museum's mannequins each have a line", mline);
    // the footbridge: across the glass from one balcony to the other
    await put(-13.2, 3.6, -11.6, Math.PI / 2);
    await t.stick(0, -1); await t.frames(60); await t.stick(0, 0); await t.frames(5);
    const br = await g(`(() => { const o = ${R}.lulu.obj.position; return { x: +o.x.toFixed(1), y: +o.y.toFixed(2), z: +o.z.toFixed(1) }; })()`);
    t.check(`🌉 along the footbridge over the lounge (x ${br.x}, y ${br.y})`, br.x > -8 && br.y > 3.4, JSON.stringify(br));
    await t.shot("bridge");
    // (the footbridge's window table is for guests)
    await put(6.2, 3.6, -11.3, Math.PI);
    await use("windowTable"); await t.frames(10);
    t.check("🔭 the window table: guests only", await g(`!${R}.data.watch`));
    await t.until(`!${R}.busy`, "the table's line", 8000);

    // ── 🚇 the rooms tube, walked end to end: the camera inside the oval all the way ──
    await put(12.6, 3.6, -6.5, Math.PI / 2);
    await t.stick(0, -1); await t.frames(30); await t.stick(0, 0);
    if (!await t.until(`${R}.data.inTube === "rooms"`, "walked into the tube's mouth", 8000)) return;
    await t.frames(30);
    const inside = () => g(`(() => { const r = ${R}, c = r.set.camera.position, o = r.lulu.obj.position; const TB = { a: 1.75, b: 1.75, cy: 1.0 }; const tx = 80;
      if (o.z < 24.4) return { wing: true, z: +o.z.toFixed(1) }; const fy = o.y; const fl = c.z < 24 ? 1.2 : 1.2 * Math.max(0, Math.min(1, (62 - c.z) / 38));
      const k = ((c.x - tx) / TB.a) ** 2 + ((c.y - (fl + TB.cy)) / TB.b) ** 2; const T2 = o.clone(); T2.y += 1.25; return { k: +k.toFixed(3), z: +o.z.toFixed(1), x: +o.x.toFixed(2), y: +fy.toFixed(2), c: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(1)], ru: +(r.riseUp || 0).toFixed(2), cd: +r.camClip(T2, c.x - o.x, 0.0, c.z - o.z, 4).d.toFixed(2), yaw: +ctx.cam.free.yaw.toFixed(2), auto: !!(ctx.cam.free.auto), clipD: +ctx.cam.free.clipD.toFixed(2), cp: +ctx.cam.free.pitch.toFixed(2) }; })()`);
    let worst = 0, last = null, steps = 0, worstQ = null;
    await t.stick(0, -1);
    for (let i = 0; i < 40; i++) {
      await t.frames(15);
      const q = await inside();
      last = q;
      if (q.wing) break;
      if (q.k > worst) { worst = q.k; worstQ = q; } steps++;
      if (i === 8) { await t.shot("tube"); await g(`(ctx.cam.free.yaw += 1.4, true)`); }    // (she looks sideways: the lens still inside)
      if (i === 10) { const q2 = await inside(); if (q2.k > worst) { worst = q2.k; worstQ = q2; } await g(`(ctx.cam.free.yaw -= 1.4, true)`); }
    }
    await t.stick(0, 0);
    t.check(`🚇 the tube walked end to end into the guest wing (${steps} checks, ${JSON.stringify(last)})`, !!(last && last.wing));
    t.check(`📷 …the camera inside the oval all the way (worst ${worst.toFixed(2)} < 1)`, worst > 0 && worst < 1, JSON.stringify(worstQ));
    t.check("👩‍✈️ …a stewardess walked the tube the other way", await g(`!!(${R}.data.passer && ${R}.data.passer.a.said)`));
    const bt = await budget();
    t.check(`the tube draws in ${bt.calls} calls, ${bt.tris} triangles`, bt.calls <= 130 && bt.tris <= 150000, JSON.stringify(bt));
    t.check("…her door is locked without a room", await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "wingDoor"); h.action(r, h); return !r.data.inRoom; })()`));

    // ── 🛏️ a day room: 60, a nap = a shorter Rested, her day goes on ──
    const c0 = await coins();
    const day = await g(`(() => { const r = ctx.hotel.debug.stays.checkIn({ day: true }); return { ok: r.ok, kind: r.stay && r.stay.kind, h: r.stay && Math.round((r.stay.until - Date.now()) / 3600000), coins: ctx.hotel.debug.wallet(), g: ctx.hotel.guest() }; })()`);
    t.check(`🕒 a day room: 60 (${c0} → ${day.coins}), ${day.h} hours, ctx.hotel.guest() says so`, day.ok && day.kind === "day" && c0 - day.coins === 60 && day.h === 3 && day.g.in && day.g.kind === "day", JSON.stringify(day));
    await coins();
    await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "wingDoor"); h.action(r, h); return true; })()`);
    if (!await t.until(`${R}.data.inRoom`, "into the day room", 10000)) return;
    await t.frames(20);
    const br2 = await budget();
    t.check(`her room draws in ${br2.calls} calls, ${br2.tris} triangles`, br2.calls <= 130 && br2.tris <= 150000, JSON.stringify(br2));
    // ── ✈️ the window: a plane in the frame within a few seconds, the spotter's card ticks ──
    const seen0 = await g(`ctx.hotel.debug.SAVE.spot.seen.length`);
    await put(46 - 0.4, 0, -4.4 + 1.3, Math.PI);          // (at the window's ✋)
    await t.frames(4);    await use("view");
    const f0 = await g(`L3.frames`);
    const inFrame = await t.until(`${R}.data.field && ${R}.data.field.pass && ${R}.data.field.pass.seenNow`, "a plane in the window", 8000);
    const secs = ((await g(`L3.frames`)) - f0) / 30;
    t.check(`✈️ at her room's window a real plane is in the picture after ${secs.toFixed(1)} s (≤ 6)`, inFrame && secs <= 6);
    // the pass at its closest: wide on screen for seconds, Lulu not in the middle of the picture
    const closest = async (where, minW, minT, shot) => {
      await g(`(window.__P = ${R}.data.field.pass, true)`);
      const near = await t.until(`window.__P && window.__P.s != null && Math.abs(window.__P.s) < 10`, `the jet at its closest (${where})`, 20000);
      const cov = await g(`ctx.hotel.debug.view.luluCovers(${R})`);
      if (shot) await t.shot(shot);
      await t.until(`!window.__P || window.__P.crossed`, `the jet gone by (${where})`, 20000);
      const P = await g(`(() => { const P = window.__P || {}; return { kind: P.kind, maxW: +(P.maxW || 0).toFixed(2), t25: +(P.t25 || 0).toFixed(1), t35: +(P.t35 || 0).toFixed(1), fov: ${R}.set.camera.fov }; })()`);
      const tt = minW >= 0.35 ? P.t35 : P.t25;
      // (which jet comes by — a landing or a take-off — depends on when she got to the window. A landing drifts past for 5 s+;
      //  a take-off is climbing fast and is that big for 1.8–2.4 s: the 2 s bar was a landing's, so a take-off's is 1.5 s.)
      const needT = P.kind === "dep" ? Math.min(minT, 1.5) : minT;
      t.check(`✈️ ${where}: at its closest the ${P.kind === "dep" ? "take-off" : "landing"} spans ${Math.round(P.maxW * 100)} % of the screen's width (≥ ${minW * 100} %), ${tt} s that big (≥ ${needT})`, near && P.maxW >= minW && tt >= needT, JSON.stringify(P));
      t.check(`…Lulu isn't in the middle of the picture (${where})`, cov === false);
    };
    await closest("her room, a phone sideways", 0.25, 2, "window-plane");
    await t.until(`__lulu3d.ctx.hotel.debug.SAVE.spot.seen.length > ${seen0}`, "the spotter's card ticks", 8000);
    // …and a phone upright
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
    await g(`(() => { const r = ${R}; ctx.hotel.debug.view.watch(r, false); r.data.field.pass = null; r.data.field.jet.visible = false; ctx.hotel.debug.view.watch(r, true); return true; })()`);
    await closest("her room, a phone upright", 0.35, 1, "window-plane-upright");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
    const card = await g(`ctx.hotel.debug.view.spotCard()`);
    t.check(`📒 …the spotter's card ticks (${card.seen.join(", ")} — ${card.seen.length}/${card.of})`, card.seen.length > seen0);
    const real = await g(`(() => { const j = ${R}.data.field.jet; return { tris: Math.round((j.geometry.index ? j.geometry.index.count : j.geometry.attributes.position.count) / 3), model: !!L3.ctx && true }; })()`);
    t.check(`…a full-size plane, not a sticker (${real.tris} triangles)`, real.tris > 200, JSON.stringify(real));
    // the full card → the framed print (+ a badge stat), never coins
    await g(`(() => { const S = ctx.hotel.debug.SAVE.spot; const all = ["KUGEL AIR","EL OY","SHMEAR JET","NU? AIR","TRANS KUGEL","BAGEL PACIFIC","OY VEY EXPRESS","SCHLEP AIR"]; S.seen = all.filter(n => n !== all[0]); ctx.hotel.debug.view.startPass(${R}, { lead: true, li: 0 }); return true; })()`);
    await t.until(`!!__lulu3d.ctx.hotel.debug.SAVE.spot.done`, "the full spotter's card", 10000);
    t.check("🖼️ the full card: the framed print goes up in her room", await g(`!!(${R}.data.print && ${R}.data.print.visible)`));
    await coins();
    await g(`(() => { const r = ${R}; ctx.hotel.debug.view.watch(r, false); return true; })()`);
    // the nap
    const rest0 = await g(`(ctx.perks && ctx.perks.list ? (ctx.perks.list().find(b => b.id === "rested") || {}).left || 0 : 0)`);
    await put(46 - 2.1 + 1.5, 0, -0.4 + 0.9, -Math.PI / 2);
    await use("sleep");
    await t.until(`!${R}.busy`, "the nap", 12000);
    await t.frames(20);
    const nap = await g(`(() => { const s = ctx.hotel.stay(), b = ctx.perks && ctx.perks.list ? ctx.perks.list().find(b => b.id === "rested") : null; return { napped: s && s.napped, slept: s && s.slept, morning: !!${R}.data.morning, b: b ? { from: b.from, mins: Math.round(b.left / 60) } : null, state: L3.state }; })()`);
    t.check(`😴 a nap + a shower: Rested ${nap.b && nap.b.mins} min (shorter than a night's), her day goes on (no morning, no night slept)`, nap.napped === 1 && nap.slept === 0 && !nap.morning && nap.b && nap.b.mins > 30 && nap.b.mins <= 60, JSON.stringify({ nap, rest0 }));
    t.check("…a second nap isn't on", await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "sleep"); h.action(r, h); return ctx.hotel.stay().napped === 1; })()`));
    // the next run doesn't start here
    t.check("…and the next run won't start at the hotel (a day room has no night)", await g(`!(ctx.hotel.stay().slept > 0)`));
    // a second day room the same real day isn't sold
    await g(`(ctx.hotel.debug.stays.checkOut(), true)`);
    t.check("🕒 one day room a real day", await g(`ctx.hotel.debug.stays.checkIn({ day: true }).why === "dayUsed"`));
    await coins();

    // ── 🔭 the same airfield from the lobby floor + the pool deck ──
    await g(`(() => { const r = ${R}; r.data.inRoom = false; r.bounds = r.data.lobbyBounds; return true; })()`);
    await put(8.6, 0, -10.0, Math.PI);
    await use("watchR");
    const lob = await t.until(`${R}.data.field.pass && ${R}.data.field.pass.seenNow`, "a plane past the lobby's glass", 8000);
    t.check("🔭 from the lobby floor's window: a plane in the picture within a few seconds", lob);
    await closest("the lobby's window", 0.25, 2, "window-plane-lobby");
    await g(`(ctx.hotel.debug.view.watch(${R}, false), true)`);
    // the pool deck's rail (on the roof: the same field, further below)
    await g(`(${R}.data.goPool(${R}), true)`);
    await t.until(`${R}.data.atPool`, "up to the pool", 8000); await t.frames(10);
    await put(-50 - 3, 0, -999, Math.PI);
    await g(`(() => { const r = ${R}, o = r.lulu.obj.position; o.z = r.bounds.z0 + 0.4; return true; })()`);
    await use("poolView");
    await closest("the pool deck's rail", 0.25, 2, "window-plane-pool");
    await g(`(() => { const r = ${R}; ctx.hotel.debug.view.watch(r, false); r.lulu.obj.position.set(8.6, 0, 2.6); r.data.atPool = false; r.bounds = r.data.lobbyBounds; return true; })()`);

    // ── 🛎️ the desk's card: what a room does, before she pays — fits a phone sideways + upright ──
    for (const [w, h, ori] of [[844, 390, "sideways"], [390, 844, "upright"]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(8);
      await put(8.6, 0, 2.6, 0);
      await g(`(() => { const r = ${R}; ctx.hotel.desk(r); return true; })()`);
      await t.until(`!!document.querySelector("#dialog.open button")`, "the desk's card", 8000);
      await t.frames(4); await t.L(`(document.querySelector("#dialog").click(), true)`); await t.frames(12);
      const fit = await t.L(`(() => { const d = document.querySelector("#dialog.open .box") || document.querySelector("#dialog.open"); const B = d.getBoundingClientRect(); const bs = [...document.querySelectorAll("#dialog.open button")]; const txt = bs.map(b => b.textContent).join(" | "); const out = bs.filter(b => { b.scrollIntoView({ block: "nearest" }); const q = b.getBoundingClientRect();          /* (a list longer than the card scrolls, on purpose: every answer must come into view) */
         return q.right > innerWidth + 1 || q.left < -1 || q.bottom > innerHeight + 1 || q.top < -1; }).length; return { w: innerWidth, h: innerHeight, box: [Math.round(B.left), Math.round(B.top), Math.round(B.right), Math.round(B.bottom)], out, txt: txt.slice(0, 300) }; })()`);
      t.check(`📱 ${ori}: the desk's card fits (${fit.out} buttons off-screen) and says what a room does`, fit.out === 0 && fit.box[2] <= fit.w + 1 && fit.box[3] <= fit.h + 1 && /Rested/.test(fit.txt) && /day room/i.test(fit.txt), JSON.stringify(fit));
      if (ori === "sideways") await t.shot("desk-card");
      for (let k = 0; k < 3; k++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog.open button")].pop(); if (b) b.click(); return true; })()`); await t.frames(4); }
      await t.until(`!document.querySelector("#dialog.open")`, "the card closed", 8000);
      await t.frames(5);
    }
    await t.page.setViewportSize({ width: 844, height: 390 });
    await coins();

    // ── 🛎️ a night's room: the guest's perks (round 2's batch 2) ──
    const pick = async (re, label) => {
      if (!await t.until(`!!document.querySelector("#dialog.open button")`, label, 10000)) return false;
      await t.frames(3); await t.L(`(document.querySelector("#dialog").click(), true)`); await t.frames(6);
      const ok = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog.open button")].find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
      await t.frames(6);
      return ok;
    };
    const closeAll = async () => { for (let k = 0; k < 6; k++) { const open = await t.L(`!!document.querySelector("#dialog.open")`); if (!open) break; await t.L(`(() => { const b = [...document.querySelectorAll("#dialog.open button")].pop(); if (b) b.click(); else document.querySelector("#dialog").click(); return true; })()`); await t.frames(5); } };
    const c1 = await coins();
    const night = await g(`(() => { const r = ctx.hotel.debug.stays.checkIn({}); return { ok: r.ok, coins: ctx.hotel.debug.wallet(), g: ctx.hotel.guest() }; })()`);
    t.check(`🛏️ a night's room: 180 (${c1} → ${night.coins}), ctx.hotel.guest() → ${night.g.kind}, tier ${night.g.tier}`, night.ok && c1 - night.coins === 180 && night.g.in && night.g.kind === "room");
    await coins();
    // 🔑 the valet brings a car she left in a town (a real parked car at the hotel's kerb, never towed)
    await g(`(ctx.cars.leaveAt("purple", { kind: "left", town: "lakewood", lx: 12, lz: 40, h: 0 }), true)`);
    const vb = await g(`(async () => { const k = await ctx.hotel.debug.valet.bring("purple"); const w = ctx.cars.where("purple"), drop = ctx.hotel.at(6.0 - 7, -28.4); const pos = ctx.cars.debug.worldOf(w); return { k, kind: w.kind, valet: w.valet, d: pos ? +Math.hypot(pos.x - drop.x, pos.z - drop.z).toFixed(1) : null, n: ctx.hotel.debug.SAVE.bring.n }; })()`);
    t.check(`🔑 the valet brings her car from Lakewood to the hotel's kerb (${vb.d} m from the drop)`, vb.k === "purple" && vb.kind === "left" && vb.valet === "tka" && vb.d != null && vb.d < 2, JSON.stringify(vb));
    await g(`(ctx.hotel.debug.SAVE.bring.n = 2, true)`);
    t.check("…two a real day", await g(`(async () => (await ctx.hotel.debug.valet.bring("purple")) === null)()`));
    await coins();
    // 📞 room service from the shops: a coffee at +50 %, the perk on; capped a stay
    const c2 = await coins();
    const rsP = g(`(() => { window.__rs = ctx.hotel.debug.conc.shopService(${R}, ctx.hotel.stay()); return true; })()`);
    await rsP;
    await pick(`/Coffee/`, "room service's list");
    await t.frames(10);
    const rs = await g(`(() => { const c = (ctx.perks.list().find(b => b.id === "coffee") || {}); return { coins: ctx.hotel.debug.wallet(), coffee: c.from, n: ctx.hotel.stay().rsShop }; })()`);
    t.check(`📞 room service from the shops: a coffee, 8 for a 5 (${c2} → ${rs.coins}), ☕ on`, c2 - rs.coins === 8 && rs.coffee === "hotel" && rs.n === 1, JSON.stringify(rs));
    await closeAll();
    await g(`(ctx.hotel.stay().rsShop = 4, true)`);
    const c3 = await coins();
    await g(`(() => { ctx.hotel.debug.conc.shopService(${R}, ctx.hotel.stay()); return true; })()`);
    await t.frames(20); await closeAll();
    t.check("…four a stay (then the elevator needs a rest), nothing charged", (await coins()) === c3);
    // 🧑‍💼 the concierge: today's specials pinged on the Map; once a real day
    await g(`(ctx.hotel.debug.SAVE.conc = null, ctx.pins && ctx.pins.clear && ctx.pins.clear(), true)`);
    await put(8.6 + 2.2, 0, 4.2 - 1.0, 0);
    await g(`(${R}.data.concierge(${R}), true)`);
    await pick(`/specials/`, "the concierge's favours");
    await t.frames(20);
    const sp = await g(`(() => ({ ping: ctx.pins.current, used: ctx.hotel.debug.SAVE.concWhat, best: ctx.hotel.debug.conc.bestSpecial() }))()`);
    t.check(`🧑‍💼 the concierge: today's best special pinged on the Map (${sp.ping}: ${sp.best && sp.best.gd && sp.best.gd.name} −${sp.best && sp.best.pct}%)`, !!sp.ping && sp.best && sp.ping === sp.best.pin && sp.used === "specials", JSON.stringify(sp));
    await closeAll();
    const c4 = await coins();
    await g(`(${R}.data.concierge(${R}), true)`);
    await t.frames(20);
    const again = await t.L(`!!document.querySelector("#dialog.open button")`);
    await closeAll();
    t.check("…one favour a real day (no menu the second time)", !again && (await coins()) === c4);
    // 🚕 a cab to her ping (a new day): out of the lobby, into the town at the pinged place, 40 coins, her car beside her
    // (a warrant on file is not the police looking for her: the cab still goes — only a chase / a fugitive stops it)
    const wb = await t.L(`import("./js/core/save.js").then(async m => { m.shared.update(s => { s.wanted = ["TEST WARRANT"]; }); const c = await import("./js/features/hotel/concierge.js"); const why = c.cabBlock(); m.shared.update(s => { s.wanted = []; }); return why; })`);
    t.check("🚕 a warrant on file alone doesn't stop the cab as \"the police\"", !/police/i.test(wb), wb);
    await g(`(ctx.hotel.debug.SAVE.conc = null, ctx.pins.ping("midwood:pizza", { from: "test" }), true)`);
    const c5 = await coins();
    await g(`(${R}.data.concierge(${R}), true)`);
    await pick(`/cab/`, "the concierge's favours");
    await closeAll();
    const there = await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood" && __lulu3d.ctx.foot.phase === "walk"`, "the cab drops her in Midwood", 60000);
    await t.frames(20);
    const cab = await g(`(() => { const tg = ctx.pins.target("midwood:pizza"), p = ctx.foot.pos, c = ctx.car; return { coins: ctx.hotel.debug.wallet(), d: tg ? +Math.hypot(tg.x - p.x, tg.z - p.z).toFixed(1) : null, car: +Math.hypot(c.pos ? c.pos.x - p.x : c.x - p.x, c.pos ? c.pos.z - p.z : c.z - p.z).toFixed(1) }; })()`);
    t.check(`🚕 the cab: out of the hotel to the pizza shop in Midwood (${cab.d} m from it, the car ${cab.car} m away), 40 coins (${c5} → ${cab.coins})`, there && cab.d != null && cab.d < 25 && c5 - cab.coins === 40 && cab.car < 30, JSON.stringify(cab));
    await t.shot("cab");
    await coins();
    t.check("💰 nothing in the hotel paid coins out", (await coins()) <= coinMax);
  },
};
