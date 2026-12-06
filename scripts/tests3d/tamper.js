// 🔌 features/tamper — TAMPERING (roadmap 57, ci/tamper), in the browser, in Midwood at night:
//   SITES   the town has junction boxes, hydrants, signal cabinets (+ the cameras' lenses): 2 draw calls for all of them
//   BOX     standing still at a box: ✋ HOLD — flip the big switch · let go early = nothing · held → the block goes DARK:
//           lamps' pools off, lit windows dark, the porch flashlights come out, a cop's sight is short there at night, a
//           house visit there: the cordless is dead + they notice slower · a flashlight finds her → the crew is told →
//           the repair bill on City Hall's ledger · at its end the crew's fixed it and every lamp is back
//   HYDRANT a summer flood (water + spray + kids): a car driving into it crawls · winter: the ice + a frozen jet
//   CABINET the beacon goes all red, cars pile up at the crossing and are held there
//   LENS    no spray bottle → no; with one, from behind: the camera sees nothing (ctx.cameras.sees false) · from the
//           front: her photo first → the bill
//   COP     a cop who SEES it → a foot chase with "TAMPERING WITH CITY PROPERTY"
//   BACKOFF 3 a real day, then a crew guards the boxes · nothing paid her a coin
//   PHONE   the dark block, upright + sideways
const W = require("../lib/qawatch.js");

module.exports = {
  name: "tamper",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,cityhall,cameras,phone,community,places,foot,realestate,repairs,homes,houseitems,tamper,seasons&tamper=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const D = `ctx.tamper.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    // ▶ PLAY: her day starts at home, on foot, in Midwood
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await W.install(t);
    // night, frozen; no traffic of its own; the law held back; a clock we drive (tamper + the crews)
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await g(`(() => { window.__tc = Date.now(); ${D}.TM.clock = () => window.__tc; if (ctx.repairs) ctx.repairs.debug.R.clock = () => window.__tc; ${D}.TM.force.holy = false; ${D}.TM.force.cop = false; ${D}.TM.force.cam = false; ${D}.TM.force.wrong = false; ${D}.reset(); return true; })()`);
    const adv = async (sec) => { await g(`(window.__tc += ${sec * 1000}, true)`); await t.frames(4); };
    await t.until(`__lulu3d.ctx.tamper.sites().length > 0`, "the sites stand", 8000);
    await t.frames(10); await W.reset(t);
    const coins0 = await coins();
    const ledger = () => g(`(ctx.cityhall.tax.ledger.bills || []).filter(b => b.tamper).map(b => ({ kind: b.tamper, amount: b.amount, what: b.what }))`);
    // the camera framing for a shot: from (ax, ay, az) at (bx, by, bz) — world
    await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__tpWrap) { const o = r.render.bind(r); window.__tpWrap = true; r.render = (s, c) => { const V = window.__tpAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } return true; })()`);
    /** A shot of site `site`: the camera `back` m along her side of it (− = the far side), `side` m across, `up` m high,
     *  looking at the point `tgt` m along her side (y ty). */
    const look = async (name, site, back, up, side, tgt = 0, ty = 1.2) => {
      await g(`(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(site)}); const dx = s.stand.x - s.x, dz = s.stand.z - s.z, d = Math.hypot(dx, dz) || 1;
        const ux = dx / d, uz = dz / d; window.__tpAt = [s.x + ux * ${back} - uz * ${side}, ${up}, s.z + uz * ${back} + ux * ${side}, s.x + ux * ${tgt}, ${ty}, s.z + uz * ${tgt}]; return true; })()`);
      await t.frames(8); await t.shot(name);
      await t.L(`(window.__tpAt = null, true)`);
    };
    const labelIs = async (want, name) => t.check(name, await t.until(`(() => { const pr = __lulu3d.ctx.foot.debug.interactables(); return !!pr && pr.label === ${JSON.stringify(want)}; })()`, name, 3000), await diag());
    /** Stand her (still) where she'd work site `id`, facing it. */
    const standAt = async (id, off = 0) => g(`(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(id)}); if (!s) return false; const F = ctx.foot.debug.F;
      const dx = s.stand.x - s.x, dz = s.stand.z - s.z, d = Math.hypot(dx, dz) || 1, x = s.stand.x + dx / d * ${off}, z = s.stand.z + dz / d * ${off};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(s.x - x, s.z - z); return true; })()`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    const diag = () => g(`(() => { const F = ctx.foot.debug.F, T = ${D}.TM, pr = ctx.foot.debug.interactables(); return JSON.stringify({ phase: F.phase, st: L3.state, pos: [+F.pos.x.toFixed(1), +F.pos.z.toFixed(1)], vel: +Math.hypot(F.vel.x, F.vel.z).toFixed(2), near: T.near && T.near.id, nearW: T.near && [+T.nearW.x.toFixed(1), +T.nearW.z.toFixed(1)], lab: T.nearLabel, best: pr && pr.label, hold: !!T.hold, log: T.log.slice(-4).map(e => e.ev), flags: ctx.tamper.flags().map(f => f.id), live: ctx.tamper.live }); })()`);

    // ════ the sites ════
    let SITES = [];
    await step("sites", async () => {
      SITES = await g(`ctx.tamper.sites()`);
      const n = k => SITES.filter(s => s.kind === k).length;
      t.check(`Midwood has junction boxes (${n("box")}), hydrants (${n("hydrant")}), signal cabinets (${n("cabinet")})`, n("box") >= 3 && n("hydrant") >= 2 && n("cabinet") >= 1, JSON.stringify(SITES.map(s => s.kind)));
      t.check("every site has a stable id (town:kind:x:z)", SITES.every(s => /^midwood:(box|hydrant|cabinet|lens):-?\d+:-?\d+$/.test(s.id)));
      const draws = await g(`[${D}.TM.props, ${D}.TM.beacon, ${D}.TM.halo].filter(Boolean).length`);
      t.check(`all of them are ${draws} draw calls (one merged mesh + the beacons + their glow)`, draws <= 3);
      const ids = await g(`ctx.tamper.sites().map(s => s.id).join()`);
      await g(`(${D}.TM.T = null, ${D}.buildTown(), true)`); await t.frames(3);
      t.check("rebuilt: the very same sites (every screen agrees)", (await g(`ctx.tamper.sites().map(s => s.id).filter(i => !/:lens:/.test(i)).join()`)) === ids.split(",").filter(i => !/:lens:/.test(i)).join());
    });
    const box = (SITES.find(s => s.kind === "box") || {}).id, hyd = (SITES.filter(s => s.kind === "hydrant")), cab = (SITES.find(s => s.kind === "cabinet") || {}).id;

    // ════ the box: found by ✋, a HOLD, the block goes dark ════
    await step("box", async () => {
      if (!box) return t.check("a box to try", false);
      await standAt(box); await t.frames(10);
      await labelIs("✋ HOLD — flip the big switch", "standing still by the box: ✋ HOLD — flip the big switch");
      await g(`(ctx.foot.debug.F.vel.set(4, 0, 0), true)`); await g(`(${D}.findNear(), true)`);
      t.check("…walking past it: no ✋ for it", !(await g(`${D}.TM.near`)));
      await g(`(ctx.foot.debug.F.vel.set(0, 0, 0), true)`); await standAt(box); await t.frames(6);
      // let go early: nothing happens
      await g(`(${D}.TM.force.hold = false, true)`);
      await t.key("e"); await t.frames(30);
      t.check("a tap (let go at once): no flag, she stops", (await g(`ctx.tamper.flags().length`)) === 0 && (await g(`ctx.foot.debug.F.phase`)) === "walk", await diag());
      // held: the ring fills, the flag
      await standAt(box); await t.frames(6);
      await g(`(${D}.TM.force.hold = true, true)`);
      await t.key("e");
      t.check("held: the ring fills over the box", await t.until(`!!__lulu3d.ctx.tamper.debug.TM.hold || __lulu3d.ctx.tamper.flags().length > 0`, "the hold", 4000), await diag());
      await look("tamper-box-hold", box, 4.5, 2.4, 1.8, 0, 1.0);
      if (!t.check("…and the block goes DARK", await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "dark")`, "dark", 8000))) return;
      await g(`(${D}.TM.force.hold = false, true)`);
      await t.frames(20);
      const lamps = await g(`${D}.TM.lampsOff | 0`), wins = await g(`${D}.TM.swapped.length`);
      t.check(`the block's street lights are off (${lamps}) and its lit windows dark (${wins})`, lamps >= 1 && wins >= 1);
      const hidden = await g(`(() => { const T = ctx.town.built, A = T.pools.instanceMatrix.array; let n = 0; for (let k = 0; k < T.lamps.length; k++) if (A[k * 16] === 0) n++; return n; })()`);
      t.check(`…really: ${hidden} lamp pools drawn at zero size`, hidden === lamps, String(hidden));
      t.check("the porch flashlights come out (night, the first minute)", await t.until(`[...__lulu3d.ctx.tamper.debug.TM.fx.values()].some(x => x.people.length >= 1)`, "neighbours", 4000));
      await look("tamper-dark-block", box, 17, 4.5, 7, -4, 1.6);
      // a cop's sight in the dark block, at night: short
      const sight = await t.L(`import("./js/core/ctx.js").then(m => { const s = ctx => null; const T = __lulu3d.ctx.tamper.sites().find(x => x.id === ${JSON.stringify(box)}); const r = (ax) => (m.hooks.copSight || []).map(fn => fn(T.x + ax, T.z, T.x, T.z)); return { far: r(40), near: r(10) }; })`);
      t.check("at night a cop 40 m off can't see her in the dark block; 10 m off he still can", sight.far.includes(false) && !sight.near.includes(false), JSON.stringify(sight));
      const look1 = await t.L(`import("./js/core/ctx.js").then(m => { const F = __lulu3d.ctx.foot.debug.F; let k = 1; for (const fn of m.hooks.copLook || []) { const r = fn(); if (r > 0) k *= r; } return +k.toFixed(2); })`);
      t.check(`a cop's look lands slower on her in the dark (× ${look1})`, look1 < 1);
      // a house in the dark block
      const V = await t.L(`import("./js/core/ctx.js").then(m => { const T = __lulu3d.ctx.tamper.sites().find(x => x.id === ${JSON.stringify(box)}); const V = { home: { key: "t:1", ap: { x: T.x + 3, z: T.z } }, hush: 1, noPhone: false }; m.runHooks("homesVisit", V); return V; })`);
      t.check(`a house in the dark block: the cordless is dead + they notice her slower (hush ${V.hush})`, V.noPhone === true && V.hush < 1);
      // a camera in the dark: blind (any whose pole stands in the block)
      // a flashlight finds her → the crew is told → the bill when they come
      await g(`(() => { const X = [...${D}.TM.fx.values()].find(x => x.people.length); const p = X.people[0], y = p.obj.rotation.y, F = ctx.foot.debug.F; const x = p.obj.position.x + Math.sin(y) * 3, z = p.obj.position.z + Math.cos(y) * 3; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return true; })()`);
      await t.frames(6);
      t.check("a neighbour's flashlight finds her: IDENTIFIED", await g(`ctx.tamper.flags().some(f => f.id === "dark" && f.seen)`));
      const b0 = (await ledger()).length;
      await adv(4 * 60 - 30);
      t.check("the crew's van is here; the neighbour told them → a repair bill on City Hall's ledger", (await ledger()).length === b0 + 1, JSON.stringify(await ledger()));
      await adv(40); await t.frames(8);
      t.check("4 minutes on: the flag is over", (await g(`ctx.tamper.flags().filter(f => f.id === "dark").length`)) === 0);
      t.check("…every lamp + window is back", (await g(`${D}.TM.swapped.length`)) === 0 && (await g(`(() => { const T = ctx.town.built, A = T.pools.instanceMatrix.array, B = ${D}.TM.lampBase; return !B || A.every((v, i) => v === B[i]); })()`)));
      await standAt(box); await t.frames(6);
      await labelIs("✋ LOOK", "the same box straight after: ✋ LOOK (a fresh padlock)");
    });

    // ════ the hydrant: a summer flood; a car in it crawls; winter: ice ════
    await step("hydrant", async () => {
      if (!hyd.length) return t.check("a hydrant to try", false);
      await g(`(${D}.SV.n = 0, ${D}.TM.force.season = "summer", true)`);
      const h = hyd[0].id;
      await standAt(h); await t.frames(6);
      await labelIs("✋ HOLD — turn the big wheel", "by a hydrant: ✋ HOLD — turn the big wheel");
      await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
      if (!t.check("held: the street floods", await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "flood")`, "flood", 8000))) return;
      await g(`(${D}.TM.force.hold = false, true)`);
      await t.frames(30);
      t.check("kids come to play in it (summer)", await g(`[...${D}.TM.fx.values()].some(x => x.flood && x.people.length >= 2)`));
      // a car driving into the water: it crawls
      const f = await g(`ctx.tamper.flags().find(f => f.id === "flood")`);
      const car = await t.L(`import("./js/features/town/plan.js").then(P => { const w = P.toWorld(${f.lx}, ${f.lz} - 20, {}); const c = __lulu3d.ctx.town.addDriver("town_van", { at: { x: w.x, z: w.z }, speed: 9, cruise: 9 }); window.__tpCar = c; return !!c; })`);
      if (car) {
        let maxIn = 0;
        for (let i = 0; i < 40; i++) { await t.frames(3); const r = await t.L(`import("./js/features/town/plan.js").then(P => { const c = window.__tpCar, L = P.toLocal(c.x, c.z, {}); return [Math.hypot(L.x - ${f.lx}, L.z - ${f.lz}), c.speed]; })`); if (r[0] < 13) maxIn = Math.max(maxIn, r[1]); }
        t.check(`a car in the flood crawls (≤ 3 m/s; top ${maxIn.toFixed(2)})`, maxIn <= 3.05);
        await t.L(`(__lulu3d.ctx.traffic.remove(window.__tpCar), true)`);
      }
      await look("tamper-flood-summer", h, -16, 4.2, 6, -4, 0.6);
      // winter: the ice
      await g(`(() => { for (const f of ${D}.TM.flags) if (f.id === "flood") ${D}.endSite(f.site); ${D}.TM.force.season = "winter"; ${D}.SV.n = 0; return true; })()`);
      const h2 = (hyd[1] || hyd[0]).id;
      const r2 = await g(`(() => { const f = ctx.tamper.raise(${JSON.stringify(h2)}, { force: true }); return f && f.id; })()`);
      await t.frames(20);
      t.check("winter: the hydrant freezes into an ice sheet + a frozen jet, no kids", r2 === "flood" && await g(`[...${D}.TM.fx.values()].some(x => x.frozen && x.flood && x.people.length === 0)`));
      await look("tamper-ice-winter", h2, -14, 3.8, 5, -4, 0.6);
      await g(`(() => { for (const f of ${D}.TM.flags) ${D}.endSite(f.site); ${D}.TM.force.season = null; return true; })()`);
    });

    // ════ the cabinet: all red, a jam ════
    await step("cabinet", async () => {
      if (!cab) return t.check("a signal cabinet to try", false);
      await g(`(${D}.SV.n = 0, ${D}.TM.force.jamCars = 3, true)`);
      await standAt(cab); await t.frames(6);
      await labelIs("✋ HOLD — press ALL the buttons", "by the cabinet: ✋ HOLD — press ALL the buttons");
      await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
      if (!t.check("held: the crossing jams", await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "jam")`, "jam", 8000))) return;
      await g(`(${D}.TM.force.hold = false, true)`);
      await t.frames(20);
      t.check("the beacon over the crossing is RED", await t.until(`__lulu3d.ctx.tamper.debug.TM.sites.some(s => s.kind === "cabinet" && s.col === 0xff2a1a)`, "red", 3000));
      const n = await g(`[...${D}.TM.fx.values()].reduce((a, x) => a + x.cars.length, 0)`);
      t.check(`cars pile up on the approaches (${n})`, n >= 3);
      await t.frames(240);
      const held = await g(`[...${D}.TM.fx.values()].reduce((a, x) => a + (x.held ? x.held.filter(c => c.speed < 0.6).length : 0), 0)`);
      t.check(`…and sit there, held at the red (${held} stopped)`, held >= 2);
      await g(`(() => { const s = ${D}.TM.sites.find(x => x.id === ${JSON.stringify(cab)}), P = ctx.town.plan, n = P.world(s.node.x, s.node.z, {}), c = P.world(s.lx, s.lz, {});
        const dx = n.x - c.x, dz = n.z - c.z, d = Math.hypot(dx, dz) || 1; window.__tpAt = [n.x + dx / d * 13 + dz / d * 5, 4.2, n.z + dz / d * 13 - dx / d * 5, n.x - dx / d * 2, 3.2, n.z - dz / d * 2]; return true; })()`);
      await t.frames(8); await t.shot("tamper-jam"); await t.L(`(window.__tpAt = null, true)`);
      await g(`(() => { for (const f of ${D}.TM.flags) ${D}.endSite(f.site); return true; })()`);
      await t.frames(10);
      t.check("the flag over: the beacon back to amber", await t.until(`__lulu3d.ctx.tamper.debug.TM.sites.every(s => s.kind !== "cabinet" || s.col !== 0xff2a1a)`, "amber", 3000));
    });

    // ════ the lens: the spray bottle; from behind (blind) / in front (her photo) ════
    await step("lens", async () => {
      await t.until(`__lulu3d.ctx.cameras.cams.length > 0`, "the cameras stand", 8000);
      await t.frames(10);
      const lens = (await g(`ctx.tamper.sites()`)).filter(s => s.kind === "lens");
      if (!t.check(`the speed cameras' lenses are sites (${lens.length})`, lens.length >= 1)) return;
      await g(`(${D}.SV.n = 0, ctx.houseitems.debug.clear(), true)`);
      await standAt(lens[0].id); await t.frames(6);
      await labelIs("✋ LOOK", "no spray bottle: ✋ LOOK (she'd need one)");
      await g(`(ctx.houseitems.add("spray"), true)`); await t.frames(4); await standAt(lens[0].id); await t.frames(6);
      await labelIs("✋ HOLD — spritz the lens", "with a spray bottle, from behind the pole: ✋ HOLD — spritz the lens");
      const ci = await g(`ctx.cameras.debug.CM.cams.findIndex(c => Math.hypot(c.x - ${lens[0].x}, c.z - ${lens[0].z}) < 0.5)`);
      t.check("before: the camera sees", await g(`ctx.cameras.sees(${ci})`) || !(await g(`ctx.cameras.debug.CM.cams[${ci}].kind === "pkwy"`)));
      const bills0 = (await ledger()).length;
      await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
      if (!t.check("held: the lens is spritzed", await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "blind")`, "blind", 6000))) return;
      await g(`(${D}.TM.force.hold = false, true)`);
      await t.frames(10);
      t.check("the camera sees NOTHING now (no ticket)", (await g(`ctx.cameras.sees(${ci})`)) === false);
      t.check("from behind: not caught, no bill", (await ledger()).length === bills0);
      await g(`(() => { const c = ctx.cameras.debug.CM.cams[${ci}], y = c.group.rotation.y; window.__tpAt = [c.x + Math.sin(y) * 4 + Math.cos(y) * 1.5, 3.6, c.z + Math.cos(y) * 4 - Math.sin(y) * 1.5, c.x, 3.9, c.z]; return true; })()`);
      await t.frames(6); await t.shot("tamper-lens"); await t.L(`(window.__tpAt = null, true)`);
      await g(`(() => { for (const f of ${D}.TM.flags) ${D}.endSite(f.site); for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.SV.n = 0; return true; })()`);
      t.check("cleaned: the camera sees again", (await g(`ctx.cameras.sees(${ci})`)) || !(await g(`ctx.cameras.debug.CM.cams[${ci}].kind === "pkwy"`)));
      // in FRONT of the lens: its picture first → identified → the bill
      await g(`(() => { const c = ctx.cameras.debug.CM.cams[${ci}], y = c.group.rotation.y, F = ctx.foot.debug.F, x = c.x + Math.sin(y) * 0.8, z = c.z + Math.cos(y) * 0.8; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); return true; })()`);
      await t.frames(6);
      await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
      if (!await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "blind")`, "blind again", 6000)) t.check("diag", false, await diag());
      await g(`(${D}.TM.force.hold = false, true)`); await t.frames(6);
      t.check("in front of the lens: the camera took HER picture first → a bill", (await ledger()).length === bills0 + 1, JSON.stringify(await ledger()));
      await g(`(() => { for (const f of ${D}.TM.flags) ${D}.endSite(f.site); return true; })()`);
    });

    // ════ a cop sees it → a foot chase with its own charge ════
    await step("cop", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.TM.force.cop = true; ctx.law.hold(0); return true; })()`);
      const r = await g(`(() => { const f = ctx.tamper.raise(${JSON.stringify(box)}); return f && f.id; })()`);
      await t.frames(10);
      const L = await g(`${D}.TM.log.filter(e => e.ev === "cop").slice(-1)[0] || null`);
      t.check(`a cop SAW her at the box: a foot chase for TAMPERING WITH CITY PROPERTY`, r === "dark" && L && L.charge === "TAMPERING WITH CITY PROPERTY" && L.chase === true, JSON.stringify(L));
      t.check("…and the bill straight away (she's identified)", (await ledger()).some(b => b.kind === "box"));
      await g(`(() => { ${D}.TM.force.cop = false; ctx.law.hold(9999); if (ctx.foot.dropChase) ctx.foot.dropChase(); for (const f of ${D}.TM.flags) ${D}.endSite(f.site); return true; })()`);
      await t.frames(20);
    });

    // ════ the back-off: 3 a real day; nothing paid her ════
    await step("backoff", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; return true; })()`);
      const ids = SITES.filter(s => s.kind !== "lens").slice(0, 4).map(s => s.id);
      const rs = await g(`${JSON.stringify(ids)}.map(id => { const f = ctx.tamper.raise(id); return typeof f === "string" ? f : f.id; })`);
      t.check(`three in a real day, then the city's on edge (${rs.join(", ")})`, rs.slice(0, 3).every(x => x.length > 2 && x !== "edge") && rs[3] === "edge");
      await g(`(() => { for (const f of ${D}.TM.flags) ${D}.endSite(f.site); return true; })()`);
      await t.frames(10);
      t.check(`no coins from any of it (${coins0} → ${await coins()}; bills are on the ledger, not taken)`, (await coins()) <= coins0);
    });

    // ════ the dark block on a phone, upright + sideways ════
    await step("phone", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; window.__tc += 3600000; ctx.tamper.raise(${JSON.stringify(box)}); return true; })()`);
      await standAt(box, 3); await t.frames(20);
      for (const [w, h, nm] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(30);
        const calls = await t.L(`__lulu3d.renderer.info.render.calls`);
        t.check(`phone ${nm}: the dark block draws in budget (${calls} calls)`, calls < 900, String(calls));
        await look("tamper-phone-" + nm, box, 15, 4.5, 5, -4, 1.6);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await g(`(() => { for (const f of ${D}.TM.flags) ${D}.endSite(f.site); return true; })()`);
    });

  },
};
