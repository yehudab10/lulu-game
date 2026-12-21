// 🚪 ci/doors, round 2 — JFK's own ways in and out: the casino (Resorts Whirled), the TKA Hotel with her own room upstairs,
// the hotel's tube into Terminal 4½ and out of the terminal's doors, the terminal's tube back into the hotel and out of the
// lobby. On foot at the door the feature says, on the landside, never on the highway (runner: scripts/lib/doorsweep.js).
const S = require("../lib/doorsweep.js");
const IN = id => `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`;
module.exports = {
  name: "doorsweep-airport",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=airport,foot,atmos,interiors,casino,hotel,unstuck,law,phone,perks,buzz,banter,abroad",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, miss = []; let done = 0;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 90000)) return;
    await g(S.CALM);
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    await g(`(() => { const s = ctx.airport.planned.s - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    if (!await t.until(`__lulu3d.ctx.hotel.ready`, "the hotel stands with it", 20000)) return;
    await g(`(() => { const p = ctx.airport.debug.world(-126, 110), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
    await g(`ctx.casino.debug.tick()`);
    if (!await t.until(`!!__lulu3d.ctx.casino.debug.building.B.at`, "the casino stands", 20000)) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    const door = async (what, at, rx, room) => {
      await S.standAt(t, at.x + at.nx, at.z + at.nz, -at.nx, -at.nz, 40);
      const doors = (await S.spotsHere(t, rx)).slice(0, 1);
      if (!doors.length) return void miss.push(`${what}: no ✋`);
      const R = await S.sweep(t, { world: "JFK", doors, near: 3.5 });
      done += R.done.length; miss.push(...R.unreached);
      if (R.done.length) t.check(`${what}: that door led into ${room}`, R.done[0].endsWith(`[${room}]`), R.done[0]);
    };
    // ── the casino ──
    const cz = await g(`(() => { const d = ctx.casino.debug.doorAt(); return { x: d.x, z: d.z, nx: d.nx, nz: d.nz }; })()`);
    await door("the casino", cz, /CASINO|WHIRLED/, await g(`ctx.casino.debug.def.id`));

    // ── the hotel with a room of her own: up the tube, into her room, then out of the front door ──
    const ho = await g(`(() => { const a = ctx.hotel.at(0, 0), d = ctx.hotel.debug.door ? ctx.hotel.debug.door() : null; return d; })()`);
    const hd = ho || await g(`(() => { let best = null; for (let r = 180; r < 215; r++) for (let f = -170; f < -96; f += 2) { const p = ctx.airport.at(f, r); if (!p) continue; ctx.foot.debug.F.pos.set(p.x, 0.05, p.z); for (const s of ctx.foot.spots()) { let a = null; try { if (/HOTEL/.test(String(typeof s.label === "function" ? s.label() : s.label))) a = s.pos(); } catch (e) {} if (a) return { x: a.x, z: a.z, nx: a.nx, nz: a.nz }; } } return best; })()`);
    if (!hd) miss.push("the hotel: no door"); else {
      await door("the hotel", hd, /HOTEL/, "hotelLobby");
      const u0 = await g(`window.__unstuckN || 0`);
      const lobby = async () => { await g(`(ctx.hotel.enter({}), true)`); return S.waitFor(t, IN("hotelLobby"), 900); };
      const back = async (what, at, near = 3.5) => {
        const out = await S.waitFor(t, `L3.state === "footRun"`, 900); await t.frames(40);
        const { probs, dist } = await S.outProbs(t, { at, world: "road", u0, near, out });
        if (!await g(`ctx.airport.inside`)) probs.push("not on JFK's landside");
        t.check(`${what} (${dist.toFixed(1)} m)`, probs.length === 0, probs.join(", ")); done++;
      };
      await S.standAt(t, hd.x + hd.nx, hd.z + hd.nz, -hd.nx, -hd.nz, 280);        // (the ✋ rests 8 s after she came out)
      if (await lobby()) {
        await g(`(ctx.hotel.debug.stays.checkIn({ day: true }), true)`);
        await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "wingDoor"); h.action(r, h); return true; })()`);
        const up = await S.waitFor(t, `__interiors.room && __interiors.room.data.inRoom`, 400);
        t.check("the hotel: in her own room upstairs", up);
        await g(`(__interiors.room.leave(), true)`);
        await back("her hotel room → head out → on the hotel's red carpet", hd);
      } else miss.push("the hotel lobby (2nd time)");
      // ── the tube: lobby → Terminal 4½ → out of the terminal's doors ──
      const td = await g(`(() => { const p = ctx.airport.at(-75, 199.2); return { x: p.x, z: p.z }; })()`);
      if (await lobby()) {
        await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "tubeTerm"); h.action(r, h); return true; })()`);
        await S.waitFor(t, `__interiors.room && __interiors.room.data.inTube === "terminal"`, 400); await t.frames(70);
        await g(`(() => { const r = __interiors.room; r.lulu.obj.position.z = r.bounds.z0 + 0.2; return true; })()`);      // (walked to the far end)
        if (await S.waitFor(t, IN("terminal"), 1200)) {
          await t.frames(20);
          await g(`(__interiors.room.leave(), true)`);
          await back("the hotel's tube → Terminal 4½ → out → at the terminal's west door", td, 6);
        } else { miss.push("the tube to the terminal"); await S.clearDialog(t, /./); }
      }
      // ── and back: terminal → the tube → the lobby → out on the carpet ──
      await S.standAt(t, td.x, td.z, 0, 1, 20);
      await g(`(ctx.airport.terminal.enter({}), true)`);
      if (await S.waitFor(t, IN("terminal"), 1200)) {
        await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "tkaTube"); h.action(r, h); return true; })()`);
        if (await S.waitFor(t, IN("hotelLobby"), 1200)) {
          await g(`(__interiors.room.leave(), true)`);
          await back("the terminal's tube → the hotel lobby → out → on the red carpet", hd);
        } else miss.push("the tube back to the hotel");
      } else miss.push("the terminal on foot");
    }
    t.check(`JFK's ways in and out (${done})`, miss.length === 0, miss.join(" | "));
  },
};
