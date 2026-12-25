// 🧳 THE FAR ROOMS, PLAYED (ci/polish-away, session 4): what a player met in the TKA Hotel, its plane, the theater, the movies and the comedy club.
const R = `window.__interiors.room`, BACK = `{ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }`;
module.exports = {
  name: "awaypress", viewport: { width: 844, height: 390 },
  query: "&randomCalls=0&enable=town,foot,interiors,hotel,airport,alive,usables,clothes,perks,broadway,cinema,comedy,together,lulu,talkcam",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true }, comedy: { hint: 1 } }, settings: { quality: "low", calm: true } },
  async run(t) {
    const g = t.game;
    const into = async (go, id) => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8);
      await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
      await g(`(${go}, true)`); return t.until(`__lulu3d.state === "interior" && ${R} && ${R}.def.id === "${id}" && ${R}.ready`, "in the room " + id, 60000);
    };
    const press = id => g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "${id}"); if (!h || (h.enabled && !h.enabled(r))) return false; r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; r.use(h); return true; })()`);
    // a canvas with holes in it on a material that isn't see-through is a black slab
    const slabs = () => t.L(`(() => { const bad = []; ${R}.set.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { const c = m && m.map && m.map.image; if (!c || !c.getContext || m.transparent || m.alphaTest > 0) continue; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, q = 0; for (let i = 3; i < d.length; i += 4 * 97) { q++; if (d[i] < 40) n++; } if (n / q > 0.02) bad.push(o.name + " " + c.width + "x" + c.height); } }); return bad; })()`);

    // ── the hotel: her room's floor is lit (the floor's shading is of the part of the hotel she's in) ──
    if (await into(`ctx.interiors.hotelLobby.enter(${BACK})`, "hotelLobby")) {
      await t.until(`!!${R}.groundInfo && window.__groundU.uGrK.value.x > 0.9`, "the lobby's floor", 30000);
      const b = await slabs(); t.check("the hotel: no black slab (the strip over the guest wing's doors)", !b.length, b.join(" | "));
      await g(`(ctx.hotel.debug.stays.checkIn({}), ${R}.data.goRoom(${R}), true)`); await t.until(`${R}.data.inRoom`, "her room", 20000);
      await t.until(`(() => { const p = ${R}.lulu.obj.position, B = window.__groundU.uGrB.value; return (p.x - B.x) * B.z > 0 && (p.x - B.x) * B.z < 1; })()`, "the floor's picture moves with her", 15000).catch(() => 0); await t.frames(30);
      const f = await g(`(() => { const U = window.__groundU, B = U.uGrB.value, T = U.uGrT.value, W = T.image.width, H = T.image.height, at = (x, z) => T.image.data[Math.max(0, Math.min(W - 1, Math.floor((x - B.x) * B.z * W))) + W * Math.max(0, Math.min(H - 1, Math.floor((z - B.y) * B.w * H)))]; return { open: at(46.6, 1.6), k: U.uGrK.value.x }; })()`);
      t.check("her hotel room: the open floor isn't black", f.open < 60 && f.k > 0.9, JSON.stringify(f));
      // …and breakfast is wheeled up beside her, not through her
      await press("sleep"); await t.until(`${R}.data.svc && ${R}.data.svc.g.visible && ${R}.data.svcRoll >= 1`, "breakfast", 40000);
      const d = await g(`(() => { const a = ${R}.data.svc.g.position, p = ${R}.lulu.obj.position; return Math.hypot(a.x - p.x, a.z - p.z); })()`);
      t.check("breakfast parks beside her", d > 0.75, d.toFixed(2));
    }
    // ── the plane's bar: the cockpit door can be reached, its clock hangs on a free piece of wall ──
    if (await into(`ctx.interiors.hotelPlane.enter(${BACK})`, "hotelPlane")) {
      await t.frames(20);
      const w = await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "cockpit"), p = { x: 0, z: -3.4 }; for (const q of [[1.05, -4.6], [h.x, h.z]]) for (let i = 0; i < 90; i++) { const dx = q[0] - p.x, dz = q[1] - p.z, l = Math.hypot(dx, dz); if (l < 0.05) break; p.x += dx / l * 0.05; p.z += dz / l * 0.05; r.collide(p, 0.3); } return Math.hypot(p.x - h.x, p.z - h.z); })()`);
      t.check("the plane: she can walk to the cockpit door", w < 0.7, w.toFixed(2));
      const c = await t.L(`import("three").then(T => { const r = ${R}, box = new T.Box3(), s = []; let k = null; r.set.scene.updateMatrixWorld(true); r.set.scene.traverse(o => { if (o.name === "AliveClock") k = new T.Box3().setFromObject(o); if (o.isMesh && o.userData.keepClear) s.push(box.setFromObject(o).clone().expandByVector(new T.Vector3(0, 0, 0.2))); }); return { clock: !!k, over: k ? s.filter(b => b.intersectsBox(k)).length : 0 }; })`);
      t.check("…and the clock hangs over nobody's menu", c.clock && c.over === 0, JSON.stringify(c));
    }
    // ── a finger can get up from a seat ──
    const getUp = async (what, seated) => {
      await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), true))`);
      if (!await t.until(seated, what + ": she sits", 30000)) return t.check(what + ": she sits", false); await t.until(`(() => { const e = document.getElementById("tx_intUp"); return e && e.offsetWidth; })()`, what + ": the button", 8000).catch(() => 0);
      const b = await t.L(`(() => { const e = document.getElementById("tx_intUp"); if (!e || !e.offsetWidth) return false; const o = { bubbles: true, cancelable: true, pointerId: 7 }; e.dispatchEvent(new PointerEvent("pointerdown", o)); setTimeout(() => e.dispatchEvent(new PointerEvent("pointerup", o)), 60); return true; })()`);
      t.check(what + ": a GET UP button for a finger", b); if (!b) return;
      t.check("…and she's up", await t.until(`!(${seated}) && !${R}.mode`, what + ": up", 20000));
    };
    if (await into(`(ctx.cinema.debug.F.shut = false, ctx.cinema.debug.at("meir", 20), ctx.cinema.enter())`, "dent")) {
      await g(`(ctx.cinema.debug.Room.S.tix = 0, import("/3d/js/features/cinema/data.js").then(M => { ctx.cinema.debug.Room.sit(${R}, { x: M.XS[3], z: M.rowZ(3), r: 3, i: 3 }); }), true)`);
      await getUp("the movies", `!!${R}.data.dent.seated && !!${R}.mode`);
    }
    if (await into(`(ctx.comedy.debug.F.shut = false, ctx.interiors.potatoCellar.enter({ exit: () => 0, door: "potatoCellar", from: "foot" }))`, "potatoCellar")) {
      await g(`(${R}.data.cm.drank = true, true)`); await t.frames(10); await press("sit"); await t.until(`!!${R}.data.cm.seat && !!${R}.mode`, "the chair", 20000); await t.frames(40);
      const ry = await g(`${R}.lulu.obj.rotation.y`); t.check("the comedy club: she faces the stage, not the wall behind her", Math.cos(ry) > 0.9, ry.toFixed(2));
      await getUp("the comedy club", `!!${R}.data.cm.seat && !!${R}.mode`);
    }
    if (await into(`ctx.broadway.enter()`, "schmaltz")) {
      await g(`(ctx.broadway.debug.at("kvetch", 60), ctx.broadway.debug.Room.giveTicket(ctx.broadway.debug.Room.state().P.n, "front", "test"), ${R}.data.bw.seat = ctx.broadway.debug.Room.seatFor(${R}, "front"), ctx.broadway.debug.Room.sit(${R}), true)`);
      await getUp("Broadway", `!!${R}.data.bw.seated && !!${R}.mode`);
      // …up again while she's still on her way along the row: she stays up, in the aisle, and the walk to the seat is over
      await t.until(`!${R}.busy`, "free", 10000).catch(() => 0); await g(`(ctx.broadway.debug.Room.sit(${R}), true)`); await t.until(`!!${R}.mode && !!${R}.data.bw.slide`, "on her way to the seat", 15000);
      await t.L(`(() => { const e = document.getElementById("tx_intUp"), o = { bubbles: true, cancelable: true, pointerId: 7 }; e.dispatchEvent(new PointerEvent("pointerdown", o)); setTimeout(() => e.dispatchEvent(new PointerEvent("pointerup", o)), 60); return true; })()`);
      await t.until(`!${R}.mode`, "up on the way", 15000); await t.frames(60);
      const w = await g(`(() => { const p = ${R}.lulu.obj.position, a = ${R}.data.bw.seat.aisle; return { d: +Math.hypot(p.x - a.x, p.z - a.z).toFixed(2), slide: !!${R}.data.bw.slide, mode: !!${R}.mode }; })()`);
      t.check("up before she got to her seat: she stays in the aisle", w.d < 1 && !w.slide && !w.mode, JSON.stringify(w)); await g(`(ctx.broadway.debug.at(null), true)`);
    }
  },
};
