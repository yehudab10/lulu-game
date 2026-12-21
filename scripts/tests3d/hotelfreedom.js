// 🗝️ ci/freedom (golden rule 14) — the TKA Hotel's doors are PEOPLE (features/hotel/gates.js):
//   • after dark, no room: Lou at the jet's stairs asks first (never a cost), then a tip boards her (exactly the tip);
//     the sneak ✋: caught → walked down, Lou knows her face for the day (no tip, no sneak) · unseen → aboard
//   • Bernie at the pool lift: never mind (first, free) · a bluff (caught → walked back to the lobby, the lift shut to her
//     for the day) · a tip (exactly the tip, up she goes)
//   • a guest's door: Doris's line, then the ✋ tries the lock — security (TRESPASSING, walked out) or a stranger's room
//   • Shabbos: just the people's plain lines — no tip, no sneak, no bluff, no lock · never a coin out
// FREEDOM_PICS=1 → 3d/docs/qa/freedom-hotel-<what>-<side>.png
const path = require("path");
const DIR = path.join(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "hotelfreedom",
  viewport: { width: 844, height: 390 },
  query: "&enable=airport,foot,atmos,law,react",
  save2d: { totalCoins: 400, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const PICS = process.env.FREEDOM_PICS === "1";
    const pic = async what => { if (!PICS) return; for (const [w, h, side] of [[844, 390, "844x390"], [390, 844, "390x844"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.page.screenshot({ path: path.join(DIR, `freedom-hotel-${what}-${side}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6); };
    const date = d => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(d)}), true))`);
    await date("2026-11-24T11:00");     // a Tuesday
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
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
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), true)`);
    if (!await t.until(`__lulu3d.ctx.atmos.night > 0.5`, "night falls", 30000)) return;
    const GD = `ctx.hotel.debug.gates`;
    const reset = () => g(`(() => { const S = ${GD}.S; S.sneaks = S.bluffs = S.locks = 0; S.louBar = S.liftBar = ""; ${GD}.GT.force = {}; ${GD}.GT.lou = ${GD}.GT.lock = 0; ctx.hotel.debug.SAVE.stay = null; ctx.hotel.debug.SAVE.dayRoom = null; return true; })()`);
    await reset();
    await g(`ctx.hotel.debug.wallet(400)`);
    const coins = () => g(`ctx.hotel.debug.wallet()`);
    const last = () => g(`(l => l.length ? l[l.length - 1].ev : "")(${GD}.GT.log)`);
    const bubbles = () => t.L(`[...document.querySelectorAll(".fbub")].map(b => b.textContent).join(" | ")`);
    const toStairs = async () => { await g(`(() => { const st = ctx.hotel.debug.H.stairs, F = ctx.foot.debug.F; ctx.hotel.debug.H.outAt = null; F.pos.set(st.x, 0.05, st.z); ctx.foot.obj.position.copy(F.pos); return true; })()`); await t.frames(2); return g(`(() => { const s = ctx.hotel.debug.stairsPos(); if (!s) return false; const F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 2, 0.05, s.z + s.nz * 2); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); F.h = Math.atan2(-s.nx, -s.nz); return true; })()`); };
    const aboard = () => t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelPlane"`, "aboard", 60000);
    const off = async () => { await g(`(window.__interiors.room.leave(), true)`); for (let i = 0; i < 40 && await g(`__lulu3d.state`) !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open")`)) await t.tap(0); else await t.frames(3); } await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back down", 30000); await t.frames(10); };
    let maxCoins = await coins();
    const track = async () => { maxCoins = Math.max(maxCoins, await coins()); };

    // ════ 1. Lou: the question first (free), then the tip ════
    t.check("at the jet's stairs after dark", await toStairs());
    const c0 = await coins();
    await g(`(() => { const s = ctx.hotel.debug.stairsPos(), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 3.2 - s.ux * 1.2, 0.05, s.z + s.nz * 3.2 - s.uz * 1.2); ctx.foot.obj.position.copy(F.pos); F.h = Math.atan2(-s.nx, -s.nz); ctx.cam.snap && ctx.cam.snap(); return true; })()`); await t.frames(20);
    t.check("first ✋: not aboard — Lou asks for a key", await g(`ctx.hotel.board()`) === false && await last() === "lou:ask");
    await t.frames(8); await pic("lou-asks");
    const said = await bubbles();
    t.check(`…a person says it, not a sign ("${said.slice(0, 70)}")`, /key/i.test(said) && /guest/i.test(said));
    t.check("…and the first ✋ cost nothing", await coins() === c0);
    await g(`(${GD}.GT.force.tip = true, true)`);
    await g(`ctx.hotel.board()`);
    t.check("second ✋: a tip — exactly 15, and she's aboard", await aboard() && await coins() === c0 - 15 && await last() === "lou:tip");
    await off();
    // a night he won't take one
    await g(`(${GD}.GT.force.tip = false, true)`); await toStairs();
    await g(`ctx.hotel.board()`); await g(`ctx.hotel.board()`);
    t.check("a night the manager's watching: Lou says no, nothing paid", await last() === "lou:tipNo" && await coins() === c0 - 15 && await g(`__lulu3d.state`) === "footRun");

    // ════ 2. the sneak: caught → walked down, Lou knows her face ════
    t.check("the sneak ✋ stands beside the stairs after dark", await g(`!!ctx.hotel.debug.sneakPos()`));
    await g(`(() => { const s = ctx.hotel.debug.sneakPos(), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 3.5, 0.05, s.z + s.nz * 3.5); ctx.foot.obj.position.copy(F.pos); F.h = Math.atan2(-s.nx, -s.nz); ctx.cam.snap && ctx.cam.snap(); return true; })()`); await t.frames(30);
    await pic("lou-no");
    await g(`(${GD}.GT.force.sneak = true, true)`);
    t.check("🤫 caught: walked down, not aboard", await g(`ctx.hotel.debug.sneak()`) === false && await last() === "lou:caught" && await g(`__lulu3d.state`) === "footRun");
    await t.frames(70);
    t.check(`…in front of the guests ("${(await bubbles()).slice(0, 80)}")`, /stowaway|throwing|exciting|DOWN|Guests/i.test(await bubbles()));
    t.check("…Lou knows her face today: no sneak ✋, and a tip is refused", !await g(`ctx.hotel.debug.sneakPos()`) && (await g(`(${GD}.GT.force.tip = true, ctx.hotel.board())`)) === false && await last() === "lou:barred");
    const odds = await g(`[${GD}.sneakOdds(), ${GD}.S.sneaks, ${GD}.S.day]`);
    t.check(`…the odds of being caught grew with the try (${JSON.stringify(odds)})`, odds[0] > 0.45);
    // unseen
    await reset(); await g(`(${GD}.GT.force.sneak = false, true)`); await toStairs();
    const c1 = await coins();
    await g(`ctx.hotel.debug.sneak()`);
    t.check("🤫 unseen: up the stairs and aboard, nothing paid", await aboard() && await coins() === c1 && await last() === "lou:sneak");
    await off();
    await track();

    // ════ 3. Shabbos: Lou's plain line only ════
    await reset(); await date("2026-11-28T11:00"); await toStairs();
    await g(`ctx.hotel.board()`); await g(`ctx.hotel.board()`);
    t.check("Shabbos: Lou's plain line twice — no tip, no sneak, nothing paid", await last() === "lou:holy" && !await g(`ctx.hotel.debug.sneakPos()`) && await coins() === c1 && await g(`__lulu3d.state`) === "footRun");
    await date("2026-11-24T11:00");

    // ════ 4. the wing: Bernie at the pool lift + a guest's door ════
    await reset();
    await g(`ctx.hotel.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "in the lobby", 60000)) return;
    const R = `__interiors.room`;
    const toWing = async (at = "lift") => { await g(`(${R}.data.toCorridor(${R}, ${JSON.stringify(at)}), true)`); return t.until(`${R}.data.inTube === "rooms"`, "in the guest wing", 10000); };
    const hot = id => g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === ${JSON.stringify(id)}); h.action(r, h); return true; })()`);
    const label = id => g(`(() => { const h = ${R}.hots.find(h => h.id === ${JSON.stringify(id)}); return typeof h.label === "function" ? h.label() : h.label; })()`);
    const opts = () => t.L(`document.querySelector("#dialog.open") ? [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent) : []`);
    const pickOpt = k => t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")[${k}])`);
    const drain = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if ((await opts()).length) return; await t.tap(0); await t.frames(3); } };
    const waitOpts = async () => { for (let i = 0; i < 60; i++) { const o = await opts(); if (o.length) return o; await t.frames(3); } return []; };
    t.check("into the guest wing", await toWing());
    t.check(`the lift's ✋ names a person (${await label("wingLift")})`, /Bernie/.test(await label("wingLift")));
    await hot("wingLift");
    const o = await waitOpts();
    t.check(`Bernie asks for a key: never mind first, then a bluff, then a tip (${o.join(" · ")})`, /Never mind/.test(o[0] || "") && /412/.test(o[1] || "") && /10/.test(o[2] || ""));
    await pic("bernie");
    const c2 = await coins();
    await pickOpt(0); await drain(); await t.frames(10);
    t.check("never mind: nothing paid, still in the wing", await coins() === c2 && await g(`${R}.data.inTube === "rooms" && !${R}.data.atPool`));
    // the bluff, caught
    await g(`(${GD}.GT.force.bluff = false, true)`);
    await hot("wingLift"); await waitOpts(); await pickOpt(1); await drain();
    t.check("🤥 a bluff that fails: walked back to the lobby", await t.until(`!${R}.data.inTube && !${R}.data.atPool`, "walked out", 10000) && await last() === "lift:caught");
    t.check("…and Bernie remembers her today", await g(`${GD}.liftBarred()`));
    await toWing(); await hot("wingLift"); await t.frames(10); await drain(); await t.frames(10);
    t.check("…back at the lift: \"You again?\" — no choices, not up", await last() === "lift:barred" && await g(`!${R}.data.atPool`));
    // the tip
    await reset(); await hot("wingLift"); await waitOpts(); await pickOpt(2); await drain();
    t.check("💵 a tenner: exactly 10, up to the pool", await t.until(`${R}.data.atPool`, "up", 10000) && await coins() === c2 - 10 && await last() === "lift:tip");
    // the bluff, believed
    await reset(); await toWing(); await g(`(${GD}.GT.force.bluff = true, true)`);
    const c3 = await coins();
    await hot("wingLift"); await waitOpts(); await pickOpt(1); await drain();
    t.check("🤥 a bluff that works: up to the pool, nothing paid", await t.until(`${R}.data.atPool`, "up", 10000) && await coins() === c3);
    t.check("…and every bluff makes the next one harder", await g(`${GD}.bluffOdds() < 0.55`));
    // a guest's door
    await reset(); await toWing("door"); await t.frames(20);
    await hot("wingDoor");
    t.check("a guest's door: Doris's line first", await last() === "lock:line");
    t.check(`…then the ✋ tries the lock (${await label("wingDoor")})`, /TRY THE LOCK/.test(await label("wingDoor")));
    await g(`(() => { const r = ${R}, o = r.lulu.obj; o.position.z += 0.9; o.rotation.y = Math.PI; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI; r.updateCamera(0, true); return true; })()`); await t.frames(20);
    await pic("lock");
    await g(`(${GD}.GT.force.lock = true, true)`);
    await hot("wingDoor");
    t.check("🔓 security walks past: TRESPASSING, walked out to the lobby", await t.until(`!${R}.data.inTube`, "walked out", 10000) && await last() === "lock:caught");
    t.check("…and the law has it on file (a warrant court knows)", await g(`ctx.law.warrants.some(c => /TRESPASSING/.test(c))`));
    await reset(); await toWing("door"); await hot("wingDoor"); await g(`(${GD}.GT.force.lock = false, true)`); await hot("wingDoor"); await t.frames(90);
    t.check("🔓 unseen: a stranger's room — nothing taken, still in the wing", await last() === "lock:open" && await g(`${R}.data.inTube === "rooms"`));
    // Shabbos in the wing
    await reset(); await date("2026-11-28T11:00");
    await hot("wingDoor"); await hot("wingDoor");
    t.check("Shabbos: the door is Doris's line twice, no lock ✋", await last() === "lock:line" && !/LOCK/.test(await label("wingDoor")));
    await hot("wingLift"); await t.frames(10); await drain();
    t.check("Shabbos: Bernie's plain line, no choices", await last() === "lift:holy");
    await date("2026-11-24T11:00");
    await track();
    t.check(`never a coin out of any of it (max ${maxCoins} ≤ 400)`, maxCoins <= 400);
  },
};
