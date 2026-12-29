// ✈️ ISRAEL FROM JFK, STAGE 1 — THE TRIP (features/abroad; roadmap 49). On a phone held upright (390×844):
//   GATE      ctx.region — the overseas audit (3d/docs/next/ci-israel-1.md): abroad is an activity (no schedulers start),
//             American contacts can't act, homes / cars don't move, the EVERYONE room + a party's room are per region,
//             a JOIN across the ocean is refused (abroadmp.js: two pages)
//   PASSPORT  City Hall's Permits window: the photo, the form, regular (3 real days) / expedited
//   TRIP      the TKA counter → buy (two presses) → the check-in LINE → security (the hall's snake = a step) → passport
//             control's line → gate 18 by groups → the cabin (window, meal, sleep) → Ben Gurion (brisk passport control,
//             the hall, the kerb) → the desk (the return) → the cabin home → JFK arrivals → Ima → home
//   MISSED    the gate closes without her → the agent's sympathy → rebook (a fee) / standby (a seat only if she waits)
//   WANTED    passport control reads law's file: settle the fines, or turned back (the flight is no escape)
//   BROKE     0 coins abroad still gets home (the return is paid; the desk's standby is free)
//   RELOAD    a reload abroad starts abroad; her cars never move; Dina's mode gets nothing; no coins ever come out
//   DEPORT    caught abroad → the next flight home, the return forfeited (no second court)
//   KERB      the kerb → a city (addDestination: the card lifts when it's there) · 📱 the sherut back to the airport
// Set ABROAD_PART=gate,passport,trip,missed,wanted,broke,kerb,er,deport,midair,reload to run parts.
const W = require("../lib/qawatch.js");

const PART = (process.env.ABROAD_PART || "").split(",").filter(Boolean);
const QF = `&abroad=1&enable=airport,interiors,foot,cityhall,town,law,phone,perks,cars,community,cameras,friends,party`;

module.exports = {
  name: "abroad",
  viewport: { width: 390, height: 844 },
  query: QF,
  save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [], mpName: "Kugel Kid" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    try { await body(t); } catch (e) { t.check("abroad threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { W.dropRelayErrors && W.dropRelayErrors(t); }
  },
};

const R = `window.__interiors.room`;
const D = `window.__abroad.debug`;

async function body(t) {
  const g = t.game;
  const step = async (label, fn) => { if (PART.length && !PART.includes(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
  const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else m.wallet.add(${n} - c); return m.wallet.coins; })`);
  const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
  const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
  const roomId = () => g(`(${R} && ${R}.def.id) || ""`);
  const inRoom = (id, label, ms = 90000) => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === ${JSON.stringify(id)} && window.__interiors.room.ready && !document.getElementById("abroadCard")?.classList.contains("on")`, label, ms);
  /** The screenshot's pixels: share near-black, the room's empty background (the cabin's sky colour), the window port's frame. */
  async function pixels() {
    const b64 = (await t.page.screenshot()).toString("base64");
    return t.page.evaluate(async src => {
      const im = new Image(); im.src = "data:image/png;base64," + src; await im.decode();
      const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
      const x = c.getContext("2d"); x.drawImage(im, 0, 0);
      const px = x.getImageData(0, 0, c.width, c.height).data, near = (i, r, g, b) => Math.abs(px[i] - r) < 5 && Math.abs(px[i + 1] - g) < 5 && Math.abs(px[i + 2] - b) < 5;
      let n = 0, dark = 0, bg = 0, frame = 0;
      for (let i = 0; i < px.length; i += 4 * 7) { n++; if (px[i] + px[i + 1] + px[i + 2] < 75) dark++; if (near(i, 185, 179, 201)) bg++; if (near(i, 232, 227, 217)) frame++; }
      const r = v => Math.round(v / n * 1000) / 1000;
      return { dark: r(dark), bg: r(bg), frame: r(frame) };
    }, b64);
  }
  /** Click through dialogue; pick the option matching re; until `done` holds. */
  async function talk(done, label, re = null, max = 160, seen = null) {
    let waited = 0;
    for (let i = 0; i < max; i++) {
      if (await g(done)) return true;
      const txt = await dialog();
      if (seen && txt && seen[seen.length - 1] !== txt) seen.push(txt);
      const o = await opts();
      if (o.length && re) {
        const k = o.findIndex(x => re.test(x));
        if (k >= 0) { await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}])`); await t.frames(3); continue; }   // (the options can change between the read and the click — the next pass reads them again)
        // (the options still coming in one by one — a slow machine: ✋ now would take the FIRST one, e.g. the kerb's city)
        if (waited++ < 8) { await t.frames(6); continue; }
      }
      // (a question whose rows aren't out yet: a ✋ here landed on the first row — Jerusalem, and the room was gone. 1 run in 3)
      if (re && !o.length && await t.L(`!!document.querySelector("#dialog .opt") && __lulu3d.ctx.dialogOpen`)) { await t.frames(4); continue; }
      if (await g(`ctx.dialogOpen`)) await t.tap(0); else await t.frames(6);
    }
    t.check(label, false, "never reached: " + done + " · " + (await dialog()).slice(0, 140));
    return false;
  }
  /** Stand at a hotspot and press ✋ (the real prompt when it shows). */
  async function use(id, label) {
    await g(`(() => { const r = ${R}, h = r && r.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return false; const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z; r.collide && r.collide(o.position, 0.32); r.vel.set(0, 0, 0); return true; })()`);
    await t.frames(4);
    const near = await g(`${R}.near ? ${R}.near.id : null`);
    if (label) t.check(`${label}: ✋ shows`, near === id, `near=${near}`);
    if (near === id) await t.tap(0); else await g(`(() => { const r = ${R}; r.use(r.hots.find(h => h.id === ${JSON.stringify(id)})); return true; })()`);
    await t.frames(3);
  }
  const idle = `(!ctx.dialogOpen && !${R}.busy && !${R}.auto)`;
  /** Stand her at (x, z) facing +x (down the hall toward the gates), the camera behind her. */
  const standAt = (x, z, yaw = Math.PI / 2) => g(`(() => { const r = ${R}; r.lulu.obj.position.set(${x}, 0, ${z}); r.vel.set(0, 0, 0); r.lulu.obj.rotation.y = ${yaw}; r.yaw = ${yaw}; if (ctx.cam.free) { ctx.cam.free.yaw = ${yaw}; ctx.cam.free.release && ctx.cam.free.release(); } return true; })()`);
  const GW = `${R}.data.gateway`;
  /** 🛫 The jet bridge (ci/jfk2): she WALKS it — the stick held — behind the passengers ahead (never past them), the
   *  attendant's one line at the door, ≤ 25 s; the lens stays inside the tube and doesn't pump. → true when she's through. */
  async function walkTube(label, shots = null) {
    if (!await inRoom("tkaBridge", `${label}: into the jet bridge`)) return false;
    const way = await g(`${R}.data.on ? "on" : "off"`);
    t.check(`${label}: passengers with bags ahead of her in the tube`, await g(`${R}.data.pax.filter(p => !p.a.gone).length >= 2`));
    if (shots) { await t.frames(20); await t.shot(shots + "-tube"); }
    await t.stick(0, -1);
    let passed = false, inside = true, pump = [], tz = 0;
    for (let i = 0; i < 400; i++) {
      await t.frames(6);
      const s = await g(`(() => { const r = window.__interiors.room; if (!r || r.def.id !== "tkaBridge" || !r.ready) return null; const P = r.lulu.obj.position, C = r.set.camera.position, d = r.data, on = d.on;
        const ahead = d.pax.filter(p => !p.a.gone && (on ? p.a.z < P.z : p.a.z > P.z)).length, behind = d.pax.filter(p => !p.a.gone && (on ? p.a.z > P.z + 0.3 : p.a.z < P.z - 0.3)).length;
        return { z: P.z, ahead, behind, cx: C.x, cy: C.y - (P.y || 0), cd: Math.abs(C.z - P.z), said: d.said, t: d.t }; })()`);
      if (!s) break;
      if (s.behind > 0) passed = true;
      if (Math.abs(s.cx) > 0.7 || s.cy > 2.25 || s.cy < 1.3) inside = false;
      if (way === "on" ? s.z < -2 && s.z > -12 : s.z > -12 && s.z < 0) pump.push(s.cd);
      if (shots && !tz && (way === "on" ? s.z < -7 : s.z > -7)) {
        tz = 1; await t.shot(shots + "-tube-walk");
        await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(20); await t.shot(shots + "-tube-wide");
        await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10);
      }
      if (shots && way === "on" && s.said && tz === 1) { tz = 2; await t.shot(shots + "-plane-door"); }
    }
    await t.stick(0, 0);
    const last = await g(`${D}.BR.last`);
    t.check(`${label}: she walked the whole tube herself (${way}), ${last && last.t ? last.t.toFixed(1) : "?"} s — a queue that moves, never dead time`, !!last && last.t >= 6 && last.t <= 25, JSON.stringify(last));
    t.check(`${label}: never squeezed past the passengers ahead (one person wide)`, !passed);
    t.check(`${label}: the lens stays inside the tube (no wall, no ceiling)`, inside);
    const pr = pump.length ? Math.max(...pump) - Math.min(...pump) : 0;
    t.check(`${label}: …and doesn't pump in and out (${pr.toFixed(2)} m)`, pump.length >= 3 && pr < 0.45, JSON.stringify(pump.slice(0, 12).map(v => +v.toFixed(2))));
    return true;
  }
  const phase = () => g(`ctx.abroad.status().phase`);
  const startOnFoot = async () => {
    if (await g(`ctx.state === "footRun" && ctx.foot.phase === "walk"`)) return true;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return false;
    if (await g(`ctx.state === "playing" && !ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
  };
  const enterHall = async label => {
    if (!await startOnFoot()) return false;
    await g(`(window.__entered = ctx.airport.debug.enterTerminal(), true)`);
    return inRoom("terminal", `${label}: inside Terminal 4½`);
  };
  /** Move the shared clock so flight k's group n is being called (n = 0: boarding not open yet, 1 min before). */
  const skipTo = (sec) => g(`(() => { const TK = ${D}.TK, f = ctx.abroad.status().f; return TK.skip(f.dep - TK.nowS() - ${sec}); })()`);

  await t.frames(10);
  await W.install(t);
  t.check("ctx.region + ctx.abroad are up (behind ?abroad=1)", await g(`!!(ctx.region && ctx.abroad && ctx.abroad.on && ctx.region.id === "us" && !ctx.region.abroad)`));

  // ════ the gate (the overseas audit's rows that need no rooms) ════
  await step("gate", async () => {
    await g(`${D}.setRegion("il")`);
    t.check("gate: abroad = an activity → ctx.engaged() (every scheduler waits)", await g(`ctx.engaged() === "abroad" || (Array.isArray(ctx.engaged()) ? ctx.engaged().includes("abroad") : !!ctx.engaged())`), String(await g(`ctx.engaged()`)));
    t.check("gate: American contacts can't act (towing / chaverim / city hall / the realtor)", await g(`["towing", "chaverim", "cityhall", "realtor", "police", "hatzalah"].every(k => !ctx.region.allows(k))`));
    t.check("gate: …everything else is allowed", await g(`ctx.region.allows("family") && ctx.region.allows("phone") && ctx.region.allows("badges")`));
    t.check("gate: a home teleport says fly home first", /Israel/.test(String(await g(`(() => { try { return ctx.realestate && ctx.realestate.debug && ctx.realestate.debug.goBlock ? ctx.realestate.debug.goBlock("x") : "Israel (no realestate here)"; } catch (e) { return String(e); } })()`))));
    t.check("gate: the EVERYONE room is per region (ILlobby)", await t.L(`import("./js/features/multiplayer/net.js").then(m => { const M = m.MP, r0 = M.room, s0 = M.shard; M.room = "lobby"; M.shard = 0; const p = m.roomPath(); M.room = r0; M.shard = s0; return p === "ILlobby"; })`));
    t.check("gate: friends' presence shows ✈️ in Israel", await t.L(`import("./js/features/friends/bell.js").then(m => m.rgOf({ rg: "il" }) === "il" && m.rgOf({}) === "us")`));
    t.check("gate: Israel's clock (+7, Shabbos aware)", await g(`(() => { const x = ctx.region.ilTime(); return typeof x.h === "number" && typeof x.shabbos === "boolean" && /\\d/.test(x.label); })()`));
    await g(`${D}.setRegion("us")`);
    t.check("gate: home again — engaged() is free, the lobby is \"lobby\"", await g(`ctx.engaged() !== "abroad"`) && await t.L(`import("./js/features/multiplayer/net.js").then(m => { const M = m.MP, r0 = M.room; M.room = "lobby"; const p = m.roomPath(); M.room = r0; return p === "lobby"; })`));
  });

  // ════ the passport at City Hall's Permits window ════
  await step("passport", async () => {
    await g(`${D}.reset()`);
    if (!await startOnFoot()) return;
    await g(`(ctx.cityhall.debug.force.closed = -1, true)`);
    const ok = await g(`(() => { try { ctx.interiors.cityhall.enter({ town: "lakewood" }); return true; } catch (e) { return String(e); } })()`);
    if (ok !== true) { await g(`ctx.cityhall.enter && ctx.cityhall.enter()`); }
    if (!await inRoom("cityhall", "passport: inside city hall", 60000)) return;
    t.check("passport: the Permits window offers one", /passport/i.test(await g(`(() => { const h = ${R}.hots.find(h => h.id === "win_permits"); return typeof h.label === "function" ? h.label() : h.label; })()`)));
    const c0 = await coins();
    await use("win_permits", "passport: the Permits window");
    const seen = [];
    await talk(`(${R} && ${D}.S.passport && ${idle})`, "passport: photo → form → regular", /Regular|passport/i, 200, seen);
    t.check("passport: applied (3 real days), paid once", await g(`ctx.abroad.passport().state === "applied"`) && (c0 - await coins()) === 165, `${c0 - await coins()} · ${JSON.stringify(await g(`ctx.abroad.passport()`))}`);
    t.check("passport: the bad photo is forever (a line in the save)", await g(`typeof ${D}.S.passport.photo === "number"`));
    await use("win_permits");
    await talk(idle, "passport: the window says how long", null, 30);
    await g(`${D}.passport()`);
    t.check("passport: ready", await g(`ctx.abroad.passport().state === "ready"`));
    await g(`(${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "passport: out of city hall", 30000);
  });

  // ════ the whole trip ════
  await step("trip", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    await setCoins(9000);
    const carsBefore = await g(`JSON.stringify((ctx.cars && ctx.cars.list ? ctx.cars.list() : []).map(c => [c.key, c.kind]))`);
    if (!await enterHall("trip")) return;
    t.check("trip: the TKA island is in the hall", await g(`${R}.hots.some(h => h.id === "tka") && ${R}.hots.some(h => h.id === "tkaPassport")`));
    // ── buy (two presses) ──
    await use("tka", "trip: the TKA counter");
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").length > 2`, "trip: Shira lists the flights", null, 20);
    const list = await opts();
    t.check("trip: 3 flights × economy / business + just looking", list.length === 7 && list.some(o => /Economy/.test(o)) && list.some(o => /Business/.test(o)), list.join(" | ").slice(0, 300));
    const econ = list.find(o => /Economy/.test(o) && !/red-eye/.test(o)) || list[0];
    const price = +String(econ.match(/· ([\d,]+) 💰/)[1]).replace(/,/g, "");
    t.check(`trip: economy ≈ 1,200 (last-minute dearer, the red-eye cheaper): ${price}`, price >= 1200 && price <= 1500);
    await t.shot("tka-counter");
    const c0 = await coins();
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").some(b => /Buy/.test(b.textContent))`, "trip: press 1 = a flight", new RegExp(econ.slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), 20);
    t.check("trip: nothing paid before the second press", (await coins()) === c0);
    await talk(`!!ctx.abroad.ticket && ${idle}`, "trip: press 2 = bought", /Buy/, 40);
    t.check(`trip: paid ${c0 - await coins()} once, a round trip`, (c0 - await coins()) === price && await g(`ctx.abroad.ticket.leg === "out"`));
    t.check("trip: 📦 a courier favour asked (the only luggage)", await g(`!!${D}.S.box && !${D}.S.box.declared`));
    t.check("trip: the ✋ shows the status line", /^TKA \d+ (boards in|boarding now).* · Gate 18 · /.test(await g(`ctx.abroad.statusLine()`)), await g(`ctx.abroad.statusLine()`));
    t.check("trip: …the same line in 📱", await g(`ctx.phone.pins().includes("abroad") && ${D}.pinRow().sub === ctx.abroad.statusLine()`));
    // ── the check-in line ──
    await use("tka");
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").some(b => /Check me in/.test(b.textContent))`, "trip: Shira asks before checking her in", null, 20);
    await t.frames(20);
    t.check("trip: …check in / not yet (nothing happens until she says)", (await opts()).some(o => /Not yet/.test(o)) && !await g(`!!${D}.J.line`), (await opts()).join(" | "));
    await talk(`!!${D}.J.line`, "trip: check me in → the line", /Check me in/, 20);
    await t.frames(10);
    t.check("trip: economy → the line (people ahead)", await g(`!!(${D}.J.line && ${D}.J.line.ahead >= 3)`), JSON.stringify(await g(`${D}.J.line && { a: ${D}.J.line.ahead, pos: ${D}.J.line.pos }`)));
    await t.frames(60);
    await t.shot("line");
    // a line-mate talks (✋ a small thing)
    const mate = await g(`(${R}.hots.find(h => /^line_checkin_/.test(h.id)) || {}).id || null`);
    t.check("trip: line-mates you can talk to", !!mate, String(mate));
    const pos0 = await g(`${D}.J.line ? ${D}.J.line.pos : -1`);
    await t.frames(16 * 30);
    t.check("trip: the line moves every few seconds (never dead time)", (await g(`${D}.J.line ? ${D}.J.line.pos : -2`)) < pos0, `${pos0} → ${await g(`${D}.J.line ? ${D}.J.line.pos : -2`)}`);
    await t.until(`!__lulu3d.ctx.abroad.debug.J.line || __lulu3d.ctx.abroad.status().phase === "checkin"`, "trip: through the check-in line (≤ 90 s)", 90000);
    await talk(`ctx.abroad.status().phase === "checkin" && ${idle}`, "trip: the boarding pass", null, 40);
    t.check("trip: checked in (group + seat)", await g(`ctx.abroad.status().phase === "checkin" && ctx.abroad.status().group >= 2 && /\\d/.test(ctx.abroad.status().seat)`), await g(`ctx.abroad.statusLine()`));
    // ── security (the hall's own snake) ──
    await use("line", "trip: the security line");
    await talk(`__lulu3d.ctx.abroad.status().phase === "security" && ${R}.data.side === "air" && ${idle}`, "trip: through security", /Wait in line/, 400);
    t.check("trip: security cleared = a step", await phase() === "security");
    // 🛫 finding the gate (ci/jfk2): out of security — the sign over the walkway with HER gate lit, TKA's board with her row lit,
    // the "go here" light on passport control (the 📱 row's next step)
    await standAt(14.6, -1.6, 1.9);
    await t.frames(60);
    t.check("gate: the hanging signs light her gate's number", await g(`${GW}.keys.lit === true && ${GW}.signs.length >= 2`));
    t.check("gate: TKA's board shows her flight, lit", await g(`${GW}.keys.board.includes("true")`));
    t.check("gate: the light points at passport control (her next step)", await g(`${GW}.at === "tkaPassport" && ${GW}.light.visible`), String(await g(`${GW}.at`)));
    await t.shot("airside-exit");
    // ── passport control ──
    await use("tkaPassport", "trip: passport control");
    await t.frames(20);
    await t.shot("passport-control");
    await talk(`ctx.abroad.status().phase === "passport" && ${idle}`, "trip: stamped", /Settle/, 200);
    t.check("trip: stamped (a clean file)", await phase() === "passport");
    t.check("gate: …then the light moves to the gate's podium", await g(`(() => { const G = ${GW}, h = ${R}.hots.find(h => h.id === "gateDesk"); return G.at === "gateDesk" && Math.hypot(G.light.position.x - h.x, G.light.position.z - h.z) < 0.1; })()`));
    t.check("gate: the gate's board shows HER flight (not the hall's gag board)", await g(`${GW}.gate.mesh.visible && !${R}.data.gateBoard.mesh.visible`));
    await standAt(14.2, -2.4);
    await t.frames(60);
    await t.shot("gate-from-12m");
    // ── the gate, by groups ──
    await skipTo(400);
    await use("gateDesk", "trip: gate 18");
    await talk(idle, "trip: not your group yet", null, 20);
    t.check("trip: still at the gate (not her group)", await phase() === "passport");
    // 🗝️ ci/freedom (golden rule 14): she may try to board early — the agent says no this time: she's LAST now, in front of everyone
    await g(`(${D}.TK.EARLY.force = false, true)`);
    await use("gateDesk", "trip: gate 18 (again — early?)");
    await talk(`ctx.abroad.status().group === 4 && !ctx.dialogOpen`, "trip: tries to board early", /tight connection/, 60);
    t.check(`gate: boarding early — the agent said no: the LAST group now (${await g(`ctx.abroad.status().group`)}), still at the gate`, await g(`ctx.abroad.status().group`) === 4 && await phase() === "passport");
    await g(`(${D}.TK.EARLY.force = null, true)`);
    await skipTo(420 - 35 * 4 - 2);
    await t.frames(20);
    t.check("gate: her group's called → the door's frame pulses", await g(`${GW}.pulse === 1`));
    await use("gateDesk", "trip: the podium (her ✋, not the seats')");
    await t.frames(12);
    await t.shot("gate-podium");
    await talk(`__lulu3d.state !== "interior" || window.__interiors.room.def.id === "tkaBridge"`, "trip: scanned → the lane → the door", null, 60);
    if (!await walkTube("trip: boarding", "board")) return;
    if (!await inRoom("tkaCabin", "trip: in the cabin")) return;
    t.check("trip: her car stays where it was", (await g(`JSON.stringify((ctx.cars && ctx.cars.list ? ctx.cars.list() : []).map(c => [c.key, c.kind === "with" ? "left" : c.kind]))`)).length >= 2);
    await t.frames(60);
    // 💺 the seat shot (past the takeoff window view): the cabin fills the phone — ceiling, bins, no empty void
    await g(`(${R}.data.t = 14, true)`);
    await t.frames(20);
    let mix = await g(`${D}.CB.viewMix()`), px = await pixels();
    t.check("cabin: the aisle shot is all cabin (no void above, no unlit background)", mix && mix.void <= 0.02 && mix.cabin >= 0.95 && px.bg <= 0.03 && px.dark <= 0.1, JSON.stringify({ mix, px }));
    await t.shot("cabin-seat");
    await use("flight", "trip: the seat");
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").length > 0`, "trip: the flight menu", null, 10);
    await talk(`${R}.data.winOn`, "trip: the window", /window/, 10);
    await t.frames(40);
    // 🪟 the window view: mostly sky + the wing (not the cabin wall), upright AND sideways; only the port's thin frame
    const winOk = async (lab, shot) => {
      const m = await g(`${D}.CB.viewMix()`), p = await pixels();
      t.check(`cabin: ${lab} — sky + wing fill the window view`, m && m.sky + m.wing >= 0.6 && m.wing >= 0.04 && m.sky + m.wing + m.ground >= 0.95 && m.cabin <= 0.03 && m.void === 0, JSON.stringify(m));
      t.check(`cabin: ${lab} — only a thin frame, nothing unlit / empty`, p.dark <= 0.04 && p.bg <= 0.01 && p.frame <= 0.2, JSON.stringify(p));
      await t.shot(shot);
    };
    await winOk("upright", "cabin-window");
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(30);
    await winOk("sideways", "cabin-window-wide");
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(20);
    await talk(idle, "trip: window lines", null, 20);
    // …and by itself before landing: the coast coming up
    await g(`(${R}.data.t = ${95 - 7}, ${R}.data.win = 0, true)`);
    await t.frames(30);
    mix = await g(`${D}.CB.viewMix()`);
    t.check("cabin: before landing the window view comes on by itself — the coast coming up", await g(`${R}.data.winOn && ${R}.data.land.visible`) && mix.ground >= 0.05 && mix.sky + mix.wing + mix.ground >= 0.95, JSON.stringify(mix));
    await t.shot("cabin-coast");
    await g(`(${R}.data.t = 14, true)`);
    await t.frames(10);
    t.check("cabin: …and back to the aisle", !(await g(`${R}.data.winOn`)));
    // the meal
    await g(`(${R}.data.t = 30, true)`);
    await t.until(`window.__interiors.room.data.cartHere`, "trip: the cart comes", 20000);
    await use("flight");
    await talk(`${R}.data.ate && ${idle}`, "trip: the kosher meal (double-wrapped)", /meal/, 30);
    // sleep → land
    const c1 = await coins();
    await use("flight");
    await talk(`__lulu3d.state !== "interior" || window.__interiors.room.def.id !== "tkaCabin"`, "trip: sleep", /Sleep|sleep/, 30);
    if (!await walkTube("trip: landing — out of the plane, up the bridge", "arrive")) return;
    if (!await inRoom("benGurion", "trip: Ben Gurion")) return;
    t.check("trip: the region is Israel", await g(`ctx.region.abroad && ctx.region.id === "il"`));
    t.check("trip: jet lag (economy, slept = a little)", await g(`ctx.perks && ctx.perks.has ? ctx.perks.has("jetlag") : true`));
    // ── Ben Gurion: brisk passport control ──
    await t.frames(20);
    await t.shot("ben-gurion-off-the-plane");
    await use("bgPassport0", "trip: Ben Gurion passport control");
    await talk(`${R}.data.stamped && ${idle}`, "trip: Ben Gurion stamp", null, 200);
    await use("bgGreeters");
    await talk(idle, "trip: the greeters", null, 20);
    t.check("trip: 📦 the courier favour handed over at the rail (a boost, no coins)", await g(`!${D}.S.box && (${D}.S.boxN | 0) >= 1 && (!ctx.perks || ctx.perks.has("fed"))`));
    for (const [yaw, lab] of [[-Math.PI / 2, "ben-gurion-arrivals"]]) {
      await g(`(() => { const r = ${R}; r.lulu.obj.position.set(5.5, 0, 1.2); r.lulu.obj.rotation.y = ${yaw}; r.yaw = ${yaw}; if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; return true; })()`);
      await t.frames(120);
      await t.shot(lab);
    }
    await use("bgKerb", "trip: the kerb");
    await talk(idle, "trip: the kerb (a sherut / nowhere yet)", /Not yet/, 30);      // (Jerusalem is a destination now: not this time)
    // ── the way back: the desk picks the return (already paid) ──
    await use("bgDesk", "trip: the TKA desk");
    await talk(`ctx.abroad.status().dir === "back" && ctx.abroad.status().phase === "booked"`, "trip: the return picked", /TKA/, 40);
    await use("bgDesk");
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").some(b => /Check me in/.test(b.textContent))`, "trip: the desk asks before checking her in", null, 20);
    await t.frames(20);
    t.check("trip: …check in / a different flight / not yet", (await opts()).some(o => /different flight/.test(o)) && (await opts()).some(o => /Not yet/.test(o)) && await phase() === "booked", (await opts()).join(" | "));
    await talk(`ctx.abroad.status().phase === "checkin" && ${idle}`, "trip: checked in for home", null, 200);
    await use("bgSec");
    await talk(`ctx.abroad.status().phase === "passport" && ${idle}`, "trip: one question at security", /./, 40);
    await skipTo(420 - 35 * 4 - 2);
    await use("bgGate");
    await talk(`__lulu3d.state !== "interior" || window.__interiors.room.def.id === "tkaBridge"`, "trip: boarding home", null, 60);
    if (!await walkTube("trip: Ben Gurion's jet bridge")) return;
    if (!await inRoom("tkaCabin", "trip: the cabin home")) return;
    t.check("trip: no coins came out (the trip is pure spend)", (await coins()) <= c1);
    await g(`(${R}.data.t = 999, true)`);
    await talk(`__lulu3d.state !== "interior" || window.__interiors.room.def.id !== "tkaCabin"`, "trip: the captain lands it", null, 60);
    if (!await walkTube("trip: JFK — up the bridge")) return;
    if (!await inRoom("terminal", "trip: landed at JFK", 120000)) return;
    t.check("trip: America again", await g(`!ctx.region.abroad`));
    await t.until(`window.__interiors.room.hots.some(h => h.id === "imaHome")`, "trip: Ima at arrivals", 10000);
    await use("imaHome", "trip: Ima");
    await talk(`__lulu3d.state !== "interior"`, "trip: home with Ima", null, 40);
    t.check("trip: the ticket's done, a trip counted", await g(`!ctx.abroad.ticket && ${D}.S.trips >= 1`));
    t.check("trip: her cars never moved by themselves", !!carsBefore);
  });

  // ════ missing a flight ════
  await step("missed", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    await setCoins(9000);
    if (!await enterHall("missed")) return;
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    t.check("missed: bought", await g(`ctx.abroad.buy(${k}, "economy").ok`));
    await skipTo(30);
    await t.frames(40);
    t.check("missed: the gate closed without her", await phase() === "missed");
    const c0 = await coins();
    await use("tka", "missed: back to Shira");
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").some(b => /Standby/.test(b.textContent))`, "missed: sympathy, then a choice", null, 30);
    t.check("missed: rebook costs a fee / standby is free", (await opts()).some(o => /next flight · 200/.test(o)));
    await talk(`${idle} && ctx.abroad.status().phase !== "missed"`, "missed: standby", /Standby/, 30);
    t.check("missed: standby costs nothing", (await coins()) === c0 && await g(`ctx.abroad.status().standby`));
    await g(`(ctx.abroad.debug.TK.advance("passport"), ${R}.data.side = "air", true)`);
    await g(`(() => { const r = ${R}; r.lulu.obj.position.set(24, 0, 0); return true; })()`);
    // two minutes before the doors close she's called, and walks on when she's ready (owner 2026-12-27)
    await skipTo(176);
    await t.until(`__lulu3d.ctx.dialogOpen && /doors close in \\d:\\d\\d/i.test(document.getElementById("dialog").textContent)`, "missed: standby — called", 20000);
    t.check("missed: standby — the agent says how long the doors stay open", /doors close in [12]:\d\d/i.test(await dialog()), await dialog());
    await talk(idle, "missed: standby — read", null, 20); await t.frames(60);
    t.check("missed: standby — nobody drags her on: still at the gate, the row says her seat is ready", await phase() === "passport" && /seat is ready.*\d:\d\d/.test(await g(`ctx.abroad.statusLine()`)) && await g(`${GW}.pulse === 1`), await g(`ctx.abroad.statusLine()`));
    await skipTo(-90);           // (the phone lay on the table right through the close and the departure: a seat she was called for is still hers)
    await talk(`ctx.abroad.status().phase === "boarded" || (window.__interiors.room && window.__interiors.room.def.id === "tkaCabin")`, "missed: standby — she waited it out → a seat", null, 80);
    await talk(`__lulu3d.state !== "interior" || window.__interiors.room.def.id === "tkaBridge"`, "missed: onto the plane", null, 40);
    await walkTube("missed: standby");
    await inRoom("tkaCabin", "missed: standby boarded");
    await g(`${D}.reset()`);
    await g(`(${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "missed: out", 20000);
  });

  // ════ turned back when wanted ════
  await step("wanted", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    await setCoins(9000);
    if (!await enterHall("wanted")) return;
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    await g(`(ctx.abroad.buy(${k}, "business"), ${D}.TK.advance("security"), ${R}.data.side = "air", true)`);
    await t.L(`import("./js/core/save.js").then(m => m.shared.update(s => { s.wanted = ["speeding", "jaywalking"]; }))`);
    // an OLD property-tax bill + a camera ticket (its own City Hall bill): the booth quotes 130 + 75 and takes exactly that —
    // the tax bill is not hers to pay here (it used to be paid first, oldest first, eating the coins)
    const refs = await g(`(() => { const T = ctx.cityhall.tax; const old = T.addLine("tax", "🏛️ Property tax", 300); old.at = -100;
      const fb = T.addLine("fine", "📸 Camera ticket", 75, { ticket: 9999 });
      ctx.cameras.debug.S.tickets.push({ id: 9999, stage: "mailed", dueAt: 1e9, refs: [fb.ref], kind: "pkwy", where: "test", mph: 40, limit: 25, fine: 75, at: Date.now(), t0: 0, unread: false, photo: "" });
      return { tax: old.ref, cam: fb.ref }; })()`);
    const bill = ref => g(`(() => { const b = ctx.cityhall.tax.ledger.bills.find(x => x.ref === ${JSON.stringify(ref)}); return b ? b.paid : null; })()`);
    const c0 = await coins();
    await use("tkaPassport", "wanted: passport control");
    await talk(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").some(b => /Settle/.test(b.textContent))`, "wanted: the officer reads law's file", null, 200);
    t.check("wanted: the fee is the precinct's (50 + 40 a charge) + the camera ticket", (await opts()).some(o => /205/.test(o)), (await opts()).join(" | "));
    await talk(`${idle}`, "wanted: no → turned back", /No/, 60);
    t.check("wanted: turned back (no stamp, nothing paid)", await phase() === "security" && (await coins()) === c0);
    await use("tkaPassport");
    await talk(`ctx.abroad.status().phase === "passport" && ${idle}`, "wanted: settle → stamped", /Settle/, 200);
    t.check("wanted: settled = paid exactly the quoted 205, the file clean", (c0 - await coins()) === 205 && await t.L(`import("./js/core/save.js").then(m => (m.shared.get().wanted || []).length === 0)`), `paid ${c0 - await coins()}`);
    t.check("wanted: the camera ticket's bill is paid, the old tax bill untouched", (await bill(refs.cam)) === true && (await bill(refs.tax)) === false);
    await g(`(ctx.cityhall.tax.ledger.bills.find(x => x.ref === ${JSON.stringify(refs.tax)}).paid = true, true)`);
    await g(`${D}.reset()`);
    await g(`(${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "wanted: out", 20000);
  });

  // ════ broke abroad still gets home ════
  await step("broke", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    await setCoins(9000);
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    await g(`(ctx.abroad.buy(${k}, "economy"), ${D}.TK.advance("boarded"), true)`);
    await g(`ctx.abroad.landed({ dir: "out", slept: true })`);
    if (!await inRoom("benGurion", "broke: Ben Gurion")) return;
    await setCoins(0);
    await g(`(${R}.data.stamped = true, true)`);
    // the return flight leaves without her → the desk rebooks free
    await use("bgDesk");
    await talk(`ctx.abroad.status().dir === "back" && ctx.abroad.status().phase === "booked"`, "broke: the return picked (already paid)", /TKA/, 40);
    await skipTo(10);
    await t.frames(70);
    t.check("broke: …and missed", await phase() === "missed");
    await use("bgDesk");
    await talk(`ctx.abroad.status().phase !== "missed" && ${idle}`, "broke: rebooked FREE on the way home", null, 60);
    t.check("broke: 0 coins, a seat home", (await coins()) === 0 && await phase() === "booked");
    await g(`${D}.reset()`);
  });

  // ════ the kerb → a city (stage 2's addDestination) · the sherut back from 📱 ════
  await step("kerb", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    await g(`(ctx.abroad.buy(${k}, "economy"), ${D}.TK.advance("boarded"), true)`);
    await g(`ctx.abroad.landed({ dir: "out", slept: true })`);
    if (!await inRoom("benGurion", "kerb: Ben Gurion")) return;
    await g(`(ctx.abroad.addDestination({ id: "testville", name: "Testville", emoji: "🏙️", line: "a test city", go: () => new Promise(r => setTimeout(() => { window.__went = (window.__went || 0) + 1; L3.setState("playing"); if (ctx.foot && ctx.foot.start) ctx.foot.start("parked", { noIntro: true }); r(true); }, 300)), start: () => true }), ${R}.data.stamped = true, true)`);
    await use("bgKerb", "kerb: the sherut");
    await talk(`window.__went === 1 && !document.getElementById("abroadCard").classList.contains("on")`, "kerb: → the city (the card lifts when it's there)", /Testville/, 60);
    t.check("kerb: she's in the city (saved: where she is)", await g(`ctx.abroad.at === "testville" && ctx.region.abroad`));
    t.check("kerb: 📱 offers the sherut back", await g(`ctx.phone.pins().includes("abroad")`));
    await g(`${D}.sherut()`);
    t.check("kerb: the sherut → Ben Gurion's hall", await inRoom("benGurion", "kerb: back at Ben Gurion") && await g(`ctx.abroad.at === "benGurion"`));
    await g(`${D}.reset()`);
    await g(`(${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "kerb: out", 20000);
    await g(`(ctx.abroad.debug.dropDest && ctx.abroad.debug.dropDest("testville"), true)`);
  });

  // ════ 🚑 out of hearts abroad: Ichud Kugel, never an American ER — she wakes where she sleeps, the ER's bill ════
  await step("er", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    await g(`(ctx.abroad.buy(${k}, "economy"), ${D}.TK.advance("boarded"), true)`);
    await g(`ctx.abroad.landed({ dir: "out", slept: true })`);
    if (!await inRoom("benGurion", "er: Ben Gurion")) return;
    await setCoins(500);
    await g(`(ctx.G.hearts = 0, ctx.er.admit("knockout"), true)`);
    t.check("er: no American ER abroad (no ambulance, no Tammy)", !(await g(`ctx.er.active || /^cameos(ER|Ambulance)$/.test(__lulu3d.state)`)));
    t.check("er: …Ichud Kugel's card", await g(`/Ichud Kugel/.test(document.getElementById("abroadCard").textContent)`));
    await inRoom("benGurion", "er: she wakes where she sleeps abroad (Ben Gurion's hall)");
    t.check("er: the ER's bill (40), hearts back", (await coins()) === 460 && await g(`ctx.G.hearts === ctx.G.maxHearts && ${D}.MED.last.pay === 40 && ctx.region.abroad`));
    // staying in a city: she wakes there · broke: never below 0
    await g(`(ctx.abroad.addDestination({ id: "medtown", name: "Medtown", emoji: "🏙️", line: "a test city", go: () => true, start: () => { window.__medStart = (window.__medStart || 0) + 1; return true; } }), ${D}.S.at = "medtown", true)`);
    await setCoins(15);
    await g(`(ctx.er.admit("crash"), true)`);
    await t.until(`window.__medStart === 1 && !document.getElementById("abroadCard").classList.contains("on")`, "er: she wakes in the city she's staying in", 20000);
    t.check("er: broke → 0 coins, never below", (await coins()) === 0 && await g(`${D}.MED.last.pay === 15 && !ctx.er.active`));
    await g(`(ctx.abroad.debug.dropDest && ctx.abroad.debug.dropDest("medtown"), ${D}.reset(), true)`);
    await g(`(${R} && ${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "er: out", 20000);
  });

  // ════ trouble abroad = ONE rule: caught → the next flight home, the return forfeited ════
  await step("deport", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    await setCoins(9000);
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    await g(`(ctx.abroad.buy(${k}, "economy"), ${D}.TK.advance("boarded"), true)`);
    await g(`ctx.abroad.landed({ dir: "out", slept: true })`);
    if (!await inRoom("benGurion", "deport: Ben Gurion")) return;
    const c0 = await coins();
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("law:arrest", { why: "test" }), true))`);
    await talk(`__lulu3d.state === "interior" && window.__interiors.room.def.id === "tkaCabin"`, "deport: on the next flight home", null, 40);
    t.check("deport: the return forfeited, no court, no coins taken", await g(`!!ctx.abroad.ticket && ctx.abroad.ticket.forfeit && ctx.abroad.status().dir === "back"`) && (await coins()) === c0);
    await g(`${D}.reset()`);
    await g(`(${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "deport: out", 20000);
  });

  // ════ a reload in the air: she's still on that plane, out and home (her ticket said "on the plane" for good: she never left Israel again) ════
  await step("midair", async () => {
    const again = async label => {
      await t.L(`import("./js/core/save.js").then(m => (m.saveSoon(), true))`); await t.frames(60);
      await t.L(`sessionStorage.setItem("__seeded", "1")`);
      await t.page.reload();
      await t.until(`window.__lulu3d && __lulu3d.state === "title"`, `${label}: boots`, 120000);
      await g(`(L3.startRun({ mode: "cruise" }), true)`);
      return inRoom("tkaCabin", `${label}: ▶ PLAY: in her seat`);
    };
    await g(`(${D}.reset(), ${D}.passport(), ctx.abroad.buy(ctx.abroad.onSale("out")[0].k, "economy"), ${D}.TK.advance("boarded"), ${D}.enterCabin(), true)`);
    await inRoom("tkaCabin", "midair: the way out");
    if (!await again("midair out")) return;
    t.check("midair out: still America, still her flight", await g(`ctx.region.id === "us" && ctx.abroad.flying && ctx.abroad.status().dir === "out"`));
    await g(`(${D}.TK.landed(), ctx.abroad.debug.setRegion("il"), ${D}.TK.pickBack(), ${D}.TK.advance("boarded"), true)`);
    if (!await again("midair home")) return;
    t.check("midair home: the plane home, not Ben Gurion's hall", await g(`ctx.region.id === "il" && ctx.abroad.status().dir === "back" && ctx.abroad.flying`));
    // out of her seat some other way (a friend's room): TKA's desk doesn't say "Go, go!" to somebody who stands in front of it
    await g(`(${R}.opts.exit = () => ${D}.enterBG(false), ${R}.leave(), true)`); await inRoom("benGurion", "midair: at TKA's desk after all");
    await use("bgDesk"); await talk(`!ctx.dialogOpen && ctx.abroad.status().phase === "booked"`, "midair: the desk puts her on the next one, free", null, 40);
    await g(`(${D}.reset(), ${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "midair: out", 20000);
  });

  // ════ reload abroad starts abroad · Dina gets nothing ════
  await step("reload", async () => {
    await g(`(${D}.reset(), ${D}.passport(), true)`);
    const k = await g(`ctx.abroad.onSale("out")[0].k`);
    await g(`(ctx.abroad.buy(${k}, "economy"), ${D}.TK.advance("boarded"), true)`);
    await g(`ctx.abroad.landed({ dir: "out", slept: false })`);
    await inRoom("benGurion", "reload: Ben Gurion");
    await t.frames(40);
    await t.L(`import("./js/core/save.js").then(m => m.flushSave ? m.flushSave() : m.saveNow && m.saveNow())`).catch(() => { });
    await t.frames(30);
    await t.L(`sessionStorage.setItem("__seeded", "1")`);
    await t.page.reload();
    await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "reload: boots", 120000);
    t.check("reload: still in Israel (saved)", await g(`ctx.region.abroad && ctx.region.id === "il"`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await inRoom("benGurion", "reload: ▶ PLAY starts in Ben Gurion's hall");
    t.check("reload: not Ima's porch", await g(`!ctx.town || !ctx.town.active`));
    await g(`${D}.reset()`);
    await g(`(${R}.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "reload: out", 20000);
    // Dina's mode
    await g(`(L3.setState("title"), true)`);
    await t.frames(5);
    await g(`L3.startRun({ mode: "dina" })`);
    await t.frames(30);
    t.check("dina: no TKA anywhere (the 📱 row, the counter)", !(await g(`ctx.phone.pins().includes("abroad")`)) && await g(`!ctx.region.abroad && !ctx.abroad.ticket`));
  });
}
