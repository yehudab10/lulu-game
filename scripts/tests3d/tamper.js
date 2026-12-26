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
//   LOOK    the blackout: a ripple out from the box (two frames mid-way), the porch lights + shops' light out too, the
//           next block still lit · by DAY: the shopkeeper steps out and looks up · the signal head stuck on red, honks
//   ALARM   (landing 2) ✋ KICK THE BUMPER → the alarm: cops near it look THERE, the owner in a bathrobe; the 2nd on the
//           same street: "that car again" (nobody looks)
//   NOISE   (landing 2) 📱 the precinct row: believed twice (the patrol's off), the 3rd brings a cop to HER
//   PHONE   at a box, the tamper ✋ + the ring, upright + sideways
const W = require("../lib/qawatch.js");

module.exports = {
  name: "tamper",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,life,law,atmos,storefronts,cityhall,cameras,phone,community,places,foot,realestate,repairs,homes,houseitems,tamper,seasons&tamper=1",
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
    await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__tpWrap) { const o = r.render.bind(r); window.__tpWrap = true; r.render = (s, c) => { const V = window.__tpAt; if (V && V.every(Number.isFinite) && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } window.__tpN = (window.__tpN || 0) + 1; try { o(s, c); } catch (e) { window.__tpErr = String(e && e.stack || e).slice(0, 600); throw e; } }; } return true; })()`);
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
    const innerH = h => h;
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
      // the moment: a pop at the box, then the lamps die in a ripple out from it (frozen mid-way for two frames)
      t.check("the pop at the box (sparks)", await t.until(`__lulu3d.ctx.tamper.debug.TM.log.some(e => e.ev === "pop")`, "pop", 3000));
      const rip = [];
      for (const [k, nm] of [[0.3, "tamper-ripple-1"], [0.65, "tamper-ripple-2"]]) {
        await g(`(${D}.TM.force.rip = ${k}, true)`); await t.frames(4);
        rip.push(await g(`${D}.TM.lampsOff | 0`));
        await look(nm, box, 12, 6.5, 30, 0, 1.5);
      }
      await g(`(${D}.TM.force.rip = null, true)`);
      await t.frames(60);
      const all = await g(`${D}.TM.lampsOff | 0`);
      t.check(`a ripple: ${rip[0]} lamps out, then ${rip[1]}, then all ${all}`, rip[0] < rip[1] && rip[1] <= all && all > rip[0], JSON.stringify(rip));
      const lamps = await g(`${D}.TM.lampsOff | 0`), wins = await g(`${D}.TM.swapped.length`);
      t.check(`the block's street lights are off (${lamps}) and its lit windows dark (${wins})`, lamps >= 1 && wins >= 1);
      const hidden = await g(`(() => { const T = ctx.town.built, A = T.pools.instanceMatrix.array; let n = 0; for (let k = 0; k < T.lamps.length; k++) if (A[k * 16] === 0) n++; return n; })()`);
      t.check(`…really: ${hidden} lamp pools drawn at zero size`, hidden === lamps, String(hidden));
      const lampsN = await g(`ctx.town.built.lamps.length`);
      t.check(`the next block still glows (${lampsN - lamps} of ${lampsN} lamps on): the dark one reads as DARK`, lampsN - lamps >= 4);
      const porch = await g(`(() => { const P = ${D}.TM.porchBase; return P ? P.off : -1; })()`);
      t.check(`the porch lights in it are out too (${porch})`, porch !== 0, String(porch));
      t.check("…and a candle or two in a window (somebody's prepared)", await g(`[...${D}.TM.fx.values()].some(x => !!x.candles)`));
      t.check("the porch flashlights come out (night, the first minute)", await t.until(`[...__lulu3d.ctx.tamper.debug.TM.fx.values()].some(x => x.people.length >= 1)`, "neighbours", 4000));
      await t.frames(70);
      await look("tamper-dark-street", box, 13, 6.5, 34, 0, 1.4);
      // …and from a porch (a neighbour's)
      await g(`(() => { const X = [...${D}.TM.fx.values()].find(x => x.people.length); const p = X.people[X.people.length - 1].obj.position, s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(box)}); const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) || 1; window.__tpAt = [p.x - dx / d * 2.5 + dz / d * 1.2, 2.6, p.z - dz / d * 2.5 - dx / d * 1.2, s.x, 1.2, s.z]; return true; })()`);
      await t.frames(8); await t.shot("tamper-dark-porch"); { const m = await g(`(() => { const p = [...${D}.TM.fx.values()].flatMap(x => x.people).find(p => p.torch); if (!p) return null; p.obj.updateMatrixWorld(true); const b = p.torch.children[1], q = b.geometry.attributes.position, V = p.obj.position.constructor, hand = p.torch.children[0].getWorldPosition(new V()), body = p.obj.position.clone().setY(1.2); let far = null, fd = 0; for (let i = 0; i < q.count; i++) { const v = new V(q.getX(i), q.getY(i), q.getZ(i)).applyMatrix4(b.matrixWorld), d = v.distanceTo(hand); if (d > fd) { fd = d; far = v; } } const out = hand.clone().sub(p.limbs.Arm_R ? p.limbs.Arm_R.getWorldPosition(new V()) : body).normalize(); return { fd, dot: far.clone().sub(hand).normalize().dot(out) }; })()`); t.check("a flashlight shines out of the hand, not back through its owner", !!m && m.dot > 0.8, JSON.stringify(m)); } await t.L(`(window.__tpAt = null, true)`);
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
      t.check("…the lamps come back with a flicker", await g(`${D}.TM.flick.length > 0 || ${D}.TM.log.some(e => e.ev === "flicker")`));
      await t.frames(80);
      t.check("…every lamp + window is back", (await g(`${D}.TM.swapped.length`)) === 0 && (await g(`(() => { const T = ctx.town.built, A = T.pools.instanceMatrix.array, B = ${D}.TM.lampBase; return !B || A.every((v, i) => v === B[i]); })()`)));
      await standAt(box); await t.frames(6);
      await labelIs("✋ LOOK", "the same box straight after: ✋ LOOK (a fresh padlock)");
    });

    // ════ by DAY: the dark block is quiet — but the shop goes dead and its keeper steps out ════
    await step("day", async () => {
      const b2 = (SITES.filter(s => s.kind === "box")[1] || {}).id || box;
      await standAt(b2, 4);
      await g(`(ctx.atmos.debug.time("noon"), ${D}.TM.force.night = 0, ${D}.SV.n = 0, true)`); await t.frames(20);
      const r = await g(`(() => { const f = ctx.tamper.raise(${JSON.stringify(b2)}, { force: true }); return f && f.id; })()`);
      t.check("by day it still flips the box", r === "dark");
      t.check("…and a shopkeeper steps out, looking up at the pole", await t.until(`[...__lulu3d.ctx.tamper.debug.TM.fx.values()].some(x => !!x.keeper)`, "keeper", 4000));
      await t.frames(60);
      await g(`(() => { const X = [...${D}.TM.fx.values()].find(x => x.keeper); const k = X.keeper.obj.position, s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(b2)}); const dx = s.stand.x - s.x, dz = s.stand.z - s.z, d = Math.hypot(dx, dz) || 1; const mx = (k.x + s.x) / 2, mz = (k.z + s.z) / 2; window.__tpAt = [mx + dx / d * 9 + dz / d * 3, 3.2, mz + dz / d * 9 - dx / d * 3, mx, 1.6, mz]; return true; })()`);
      await g(`(() => { const X = [...${D}.TM.fx.values()].find(x => x.keeper); const k = X.keeper.obj.position, s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(b2)}); const ux = s.stand.x - s.x, uz = s.stand.z - s.z, u = Math.hypot(ux, uz) || 1; window.__tpAt = [s.x + ux / u * 12 + uz / u * 4, 3.6, s.z + uz / u * 12 - ux / u * 4, (k.x + s.x) / 2, 1.5, (k.z + s.z) / 2]; return true; })()`);
      await t.frames(8); await t.shot("tamper-day-keeper"); await t.L(`(window.__tpAt = null, true)`);
      await g(`(() => { ctx.tamper.endAll(); ctx.atmos.debug.time("night"); ${D}.TM.force.night = null; return true; })()`);
      await t.frames(20);
      await t.frames(80);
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
      await g(`(() => { ctx.tamper.endAll(); ${D}.TM.force.season = "winter"; ${D}.SV.n = 0; return true; })()`);
      const h2 = (hyd[1] || hyd[0]).id;
      const r2 = await g(`(() => { const f = ctx.tamper.raise(${JSON.stringify(h2)}, { force: true }); return f && f.id; })()`);
      await t.frames(20);
      t.check("winter: the hydrant freezes into an ice sheet + a frozen jet, no kids", r2 === "flood" && await g(`[...${D}.TM.fx.values()].some(x => x.frozen && x.flood && x.people.length === 0)`));
      await look("tamper-ice-winter", h2, -14, 3.8, 5, -4, 0.6);
      await g(`(() => { ctx.tamper.endAll(); ${D}.TM.force.season = null; return true; })()`);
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
      t.check("the signal head over the crossing is stuck: all four faces RED", await t.until(`__lulu3d.ctx.tamper.debug.TM.sites.some(s => s.kind === "cabinet" && s.jam && s.st === "r1")`, "red", 4000));
      const n = await g(`[...${D}.TM.fx.values()].reduce((a, x) => a + x.cars.length, 0)`);
      t.check(`cars pile up on the approaches (${n})`, n >= 3);
      await t.frames(240);
      const held = await g(`[...${D}.TM.fx.values()].reduce((a, x) => a + (x.held ? x.held.filter(c => c.speed < 0.6).length : 0), 0)`);
      t.check(`…and sit there, held at the red (${held} stopped)`, held >= 2);
      const honks = await g(`[...${D}.TM.fx.values()].reduce((a, x) => a + (x.honks || 0), 0)`);
      t.check(`the first car in a queue honks, once (${honks})`, honks >= 1 && honks <= 4);
      await g(`(() => { const s = ${D}.TM.sites.find(x => x.id === ${JSON.stringify(cab)}), P = ctx.town.plan, n = P.world(s.node.x, s.node.z, {}), c = P.world(s.lx, s.lz, {});
        const dx = n.x - c.x, dz = n.z - c.z, d = Math.hypot(dx, dz) || 1; window.__tpAt = [n.x - dx / d * 4.5 + dz / d * 3, 4.4, n.z - dz / d * 4.5 - dx / d * 3, n.x, 5.1, n.z]; return true; })()`);
      await g(`(${D}.TM.t = Math.floor(${D}.TM.t / 1.8) * 1.8 + 0.2, true)`);
      await t.frames(3); await t.shot("tamper-signal-head"); await t.L(`(window.__tpAt = null, true)`);
      await g(`(() => { const s = ${D}.TM.sites.find(x => x.id === ${JSON.stringify(cab)}), P = ctx.town.plan, n = P.world(s.node.x, s.node.z, {}), c = P.world(s.lx, s.lz, {});
        const dx = n.x - c.x, dz = n.z - c.z, d = Math.hypot(dx, dz) || 1; window.__tpAt = [n.x + dx / d * 13 + dz / d * 5, 4.2, n.z + dz / d * 13 - dx / d * 5, n.x - dx / d * 2, 3.2, n.z - dz / d * 2]; return true; })()`);
      await t.frames(8); await t.shot("tamper-jam"); await t.L(`(window.__tpAt = null, true)`);
      await g(`(() => { ctx.tamper.endAll(); return true; })()`);
      await t.frames(10);
      t.check("the flag over: the signal back to blinking amber", await t.until(`__lulu3d.ctx.tamper.debug.TM.sites.every(s => s.kind !== "cabinet" || !s.jam)`, "amber", 3000));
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
      await g(`(() => { ctx.tamper.endAll(); for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.SV.n = 0; return true; })()`);
      t.check("cleaned: the camera sees again", (await g(`ctx.cameras.sees(${ci})`)) || !(await g(`ctx.cameras.debug.CM.cams[${ci}].kind === "pkwy"`)));
      // in FRONT of the lens: its picture first → identified → the bill
      await g(`(() => { const c = ctx.cameras.debug.CM.cams[${ci}], y = c.group.rotation.y, F = ctx.foot.debug.F, x = c.x + Math.sin(y) * 0.8, z = c.z + Math.cos(y) * 0.8; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); return true; })()`);
      await t.frames(6);
      await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
      if (!await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "blind")`, "blind again", 6000)) t.check("diag", false, await diag());
      await g(`(${D}.TM.force.hold = false, true)`); await t.frames(6);
      t.check("in front of the lens: the camera took HER picture first → a bill", (await ledger()).length === bills0 + 1, JSON.stringify(await ledger()));
      await g(`(() => { ctx.tamper.endAll(); return true; })()`);
    });

    // ════ a cop sees it → a foot chase with its own charge ════
    await step("cop", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.TM.force.cop = true; ctx.law.hold(0); return true; })()`);
      const r = await g(`(() => { const f = ctx.tamper.raise(${JSON.stringify(box)}); return f && f.id; })()`);
      await t.frames(10);
      const L = await g(`${D}.TM.log.filter(e => e.ev === "cop").slice(-1)[0] || null`);
      t.check(`a cop SAW her at the box: a foot chase for TAMPERING WITH CITY PROPERTY`, r === "dark" && L && L.charge === "TAMPERING WITH CITY PROPERTY" && L.chase === true, JSON.stringify(L));
      t.check("…and the bill straight away (she's identified)", (await ledger()).some(b => b.kind === "box"));
      await g(`(() => { ${D}.TM.force.cop = false; ctx.law.hold(9999); if (ctx.foot.dropChase) ctx.foot.dropChase(); ctx.tamper.endAll(); return true; })()`);
      await t.frames(20);
    });

    // ════ landing 2: a parked car's alarm as a decoy ════
    await step("alarm", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.SV.streets = {}; return true; })()`);
      // a parked car near the box: stand her at its bumper end (the door side is the hotwire's)
      const at = await t.L(`import("./js/features/town/plan.js").then(P => { const T = __lulu3d.ctx.town.built, s = __lulu3d.ctx.tamper.debug.TM.sites.find(x => x.kind === "box"); let best = null, bd = 1e9;
        for (const pc of T.pcars) { if (pc.gone) continue; const d = Math.hypot(pc.x - s.lx, pc.z - s.lz); if (d < bd) { bd = d; best = pc; } }
        if (!best) return null; const e = (best.off || 1.2) * 2 + 0.25, lx = best.x + Math.sin(best.rot) * (e + 0.3), lz = best.z + Math.cos(best.rot) * (e + 0.3), w = P.toWorld(lx, lz, {}), c = P.toWorld(best.x, best.z, {});
        const F = __lulu3d.ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(c.x - w.x, c.z - w.z); return { x: c.x, z: c.z, rot: best.rot }; })`);
      if (!t.check("a parked car to kick", !!at)) return;
      await t.frames(20);
      await labelIs("✋ KICK THE BUMPER", "at a parked car's bumper end: ✋ KICK THE BUMPER");
      await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
      if (!t.check("kicked: the alarm (a decoy flag)", await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "decoy")`, "decoy", 6000), await diag())) return;
      await g(`(${D}.TM.force.hold = false, true)`); await t.frames(30);
      const f = await g(`ctx.tamper.flags().find(f => f.id === "decoy")`);
      t.check("…it works the first time on this street", !!f && !f.dud);
      const cs = await t.L(`import("./js/core/ctx.js").then(m => { const c = ${JSON.stringify(at)}; const r = (cx, cz, hx, hz) => (m.hooks.copSight || []).map(fn => fn(cx, cz, hx, hz)); return { near: r(c.x + 12, c.z, c.x + 40, c.z), close: r(c.x + 12, c.z, c.x + 15, c.z) }; })`);
      t.check("a cop by the car is looking THERE (can't see her 28 m off); right by him he still can", cs.near.includes(false) && !cs.close.includes(false), JSON.stringify(cs));
      t.check("…the town's patrol car near it too", await g(`${D}.patrolBusy({ x: ${at.x} + 10, z: ${at.z} })`));
      t.check("the owner comes out in a bathrobe", await t.until(`[...__lulu3d.ctx.tamper.debug.TM.fx.values()].some(x => !!x.owner)`, "owner", 4000));
      await t.frames(40);
      await g(`(() => { const c = ${JSON.stringify(at)}, X = [...${D}.TM.fx.values()].find(x => x.owner), o = X ? X.owner.obj.position : { x: c.x + 3, z: c.z }, F = ctx.foot.pos;
        const mx = (c.x + o.x) / 2, mz = (c.z + o.z) / 2, dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz) || 1; let px = -dz / d, pz = dx / d;
        if ((F.x - mx) * px + (F.z - mz) * pz < 0) { px = -px; pz = -pz; }
        const k = Math.max(13, d * 1.1); window.__tpAt = [mx + px * k, 5.2, mz + pz * k, mx, 0.8, mz]; return true; })()`);
      await t.frames(6); await t.shot("tamper-alarm"); await t.L(`(window.__tpAt = null, true)`);
      // the 2nd on the same street: "that car again"
      await g(`(() => { ctx.tamper.endAll(); for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.SV.n = 0; return true; })()`);
      await t.frames(10);
      const f2 = await g(`(() => { const s = [...${D}.TM.bumpers.values()][0]; const f = ctx.tamper.raise(s.id); return typeof f === "string" ? f : { id: f.id, dud: !!f.dud }; })()`);
      t.check(`the 2nd on the same street: nobody looks ("that car again")`, f2 && f2.id === "decoy" && f2.dud === true, JSON.stringify(f2));
      const cs2 = await t.L(`import("./js/core/ctx.js").then(m => { const c = ${JSON.stringify(at)}; return (m.hooks.copSight || []).map(fn => fn(c.x + 12, c.z, c.x + 40, c.z)); })`);
      t.check("…so the cops aren't distracted either", !cs2.includes(false));
      await g(`(() => { ctx.tamper.endAll(); return true; })()`);
    });

    // ════ landing 2: the noise complaint (📱 📞 Contacts › 🚓 Precinct: someone she calls is a contact since ci/phone, door.js › KIND) ════
    await step("noise", async () => {
      await g(`(() => { ${D}.SV.n = 0; ${D}.SV.calls = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; return true; })()`);
      await standAt(box, 4); await t.frames(6);
      const row = await t.L(`import("./js/features/community/calls.js").then(m => { const c = m.CONTACTS.find(x => x.id === "pin_tamperNoise"); return c ? { on: !!c.when(), name: c.name, tag: c.tag } : null; })`);
      const pins = await t.L(`import("./js/features/phone/inbox.js").then(m => m.pins())`);
      t.check("📱 a contact: 🚓 Precinct — non-emergency (a row on a list, not a pop-up; one place only)", !!row && row.on && /Precinct/.test(row.name) && /Report a noise/.test(row.tag) && !pins.includes("tamperNoise"), JSON.stringify({ row, pins }));
      const o1 = await g(`ctx.tamper.call()`);
      const her = await g(`(() => { const p = ctx.foot.pos; return { x: p.x, z: p.z }; })()`);
      t.check(`the 1st call: believed (${o1}) — the patrol on her block is off to it`, o1 === "go" && await g(`${D}.patrolBusy({ x: ${her.x} + 20, z: ${her.z} })`));
      t.check("…a cruiser in law's chase is not (it's only the patrol)", (await t.L(`import("./js/core/ctx.js").then(m => (m.hooks.copSight || []).map(fn => fn(${her.x} + 30, ${her.z}, ${her.x}, ${her.z})))`)).every(v => v !== false));
      await g(`(() => { ctx.tamper.endAll(); for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.SV.n = 0; return true; })()`);
      const o2 = await g(`ctx.tamper.call()`);
      t.check(`the 2nd: "the girl who cried kugel" — still sent (${o2})`, o2 === "go" && /kugel/.test(await g(`${D}.TM.noiseMsg`)));
      await g(`(() => { ctx.tamper.endAll(); for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; ${D}.SV.n = 0; ctx.law.hold(0); return true; })()`);
      const b0 = (await ledger()).length;
      const o3 = await g(`ctx.tamper.call()`);
      await t.frames(10);
      t.check(`the 3rd brings a cop to HER (${o3}) + a bill for the wasted run`, o3 === "cop" && (await ledger()).length === b0 + 1);
      await g(`(() => { ctx.law.hold(9999); if (ctx.foot.dropChase) ctx.foot.dropChase(); return true; })()`);
      t.check("…a 4th: nobody answers", (await g(`ctx.tamper.call()`)) === "deaf");
      await t.frames(20);
    });

    // ════ the back-off: 3 a real day; nothing paid her ════
    await step("backoff", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; return true; })()`);
      const ids = SITES.filter(s => s.kind !== "lens").slice(0, 4).map(s => s.id);
      const rs = await g(`${JSON.stringify(ids)}.map(id => { const f = ctx.tamper.raise(id); return typeof f === "string" ? f : f.id; })`);
      t.check(`three in a real day, then the city's on edge (${rs.join(", ")})`, rs.slice(0, 3).every(x => x.length > 2 && x !== "edge") && rs[3] === "edge");
      await g(`(() => { ctx.tamper.endAll(); return true; })()`);
      await t.frames(10);
      t.check(`no coins from any of it (${coins0} → ${await coins()}; bills are on the ledger, not taken)`, (await coins()) <= coins0);
    });

    // ════ the dark block on a phone, upright + sideways ════
    await step("phone", async () => {
      await g(`(() => { ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; window.__tc += 3600000; return true; })()`);
      for (const [w, h, nm] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await standAt(box); await t.frames(30);
        await labelIs("✋ HOLD — flip the big switch", `phone ${nm}: the tamper ✋ at the box`);
        // (urgent only right at it: from metres off it took the ✋ from the person, the stairs, the shop door she stood at)
        const pr = await g(`(() => { const N = ${D}.TM.nearW, F = ctx.foot.debug.F, x = F.pos.x, z = F.pos.z, o = []; for (const d of [0.5, 2]) { F.pos.x = N.x + d; F.pos.z = N.z; o.push(${D}.SPOT.first); } F.pos.x = x; F.pos.z = z; return o.join(); })()`);
        t.check(`phone ${nm}: its ✋ comes first right at the box, not two metres off`, pr === "true,false", pr);
        // (framed from behind her, the way her camera sits — the HUD and the ✋ prompt are the real ones)
        const camAt = `(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(box)}); const dx = s.stand.x - s.x, dz = s.stand.z - s.z, d = Math.hypot(dx, dz) || 1; window.__tpAt = [s.stand.x + dx / d * 4.2 - dz / d * 1.0, 2.7, s.stand.z + dz / d * 4.2 + dx / d * 1.0, s.x, 1.3, s.z]; return true; })()`;
        await g(camAt); await t.frames(8); await t.shot("tamper-phone-" + nm);
        const calls = await t.L(`__lulu3d.renderer.info.render.calls`);
        t.check(`phone ${nm}: in budget (${calls} calls)`, calls < 900, String(calls));
        // the ring as it fills (held), clear of the HUD
        await g(`(${D}.TM.force.hold = true, true)`); await t.key("e");
        await t.until(`!!__lulu3d.ctx.tamper.debug.TM.hold`, "hold", 3000); await t.frames(12); 
        const ring = await t.L(`(() => { __lulu3d.drawNow(); const T = __lulu3d.ctx.tamper.debug.TM, h = T.hold; if (!h || !h.ring) return null; const v = h.ring.getWorldPosition(__lulu3d.ctx.camera.position.clone()).project(__lulu3d.ctx.camera); return [+((v.x + 1) / 2 * innerWidth).toFixed(0), +((1 - v.y) / 2 * innerHeight).toFixed(0)]; })()`);
        await t.shot("tamper-phone-" + nm + "-hold"); await t.L(`(window.__tpAt = null, true)`);
        t.check(`phone ${nm}: the ring is on screen, clear of the top HUD + the bottom prompt (${ring})`, !ring || (ring[1] > 90 && ring[1] < innerH(h) - 110 && ring[0] > 20 && ring[0] < w - 20), JSON.stringify(ring));
        await t.until(`__lulu3d.ctx.tamper.flags().length > 0`, "flag", 4000);
        await g(`(() => { ${D}.TM.force.hold = false; ctx.tamper.endAll(); ${D}.SV.n = 0; for (const k of Object.keys(${D}.SV.cool)) delete ${D}.SV.cool[k]; return true; })()`);
        await t.frames(70);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await g(`(() => { ctx.tamper.endAll(); return true; })()`);
    });

  },
};
