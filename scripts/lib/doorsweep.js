// 🚪 ci/doors — THE DOOR SWEEP's runner (the owner, 2026-12-21: "Exiting the walls street building teleported to the
// highway — plz fix there and anywhere else"). Used by scripts/tests3d/doorsweep*.js, one file per world.
//
// The door list comes from the engine's own registry — every ✋ spot foot knows (`ctx.foot.spots()`) that is a door
// (`door:` or `walkIn:`) and stands where she is — so a door added tomorrow is swept without touching this file.
// For each door: she stands in front of it, goes in (walks into the doorway when it's a walk-in door, else its ✋;
// a short menu → the row that goes in), leaves by the room's own exit (`room.leave()`), and then:
//   on foot (footRun, walking) · within NEAR m of that door's ✋ spot · in the same town / world she went in from ·
//   on ground (unstuck's own badNow() says nothing) · the camera near her and finite · unstuck's rescue never fired.
// Doors she can't get through (a lock, a person who says no, a closed hour…) are LISTED with the reason — not failed.
const NEAR = 4.5;
const fs = require("fs"), path = require("path");
/** Every feature on, as a player has them (a test page reads `enable=` literally — `all` doesn't switch on a place like
 *  the campus): each folder under 3d/js/features, minus the random / overlay ones that would only get in the way. */
const QUIET = new Set(["roadevents", "cameos", "looktest", "dualsense", "native", "install", "bugreport", "netping", "fresh", "whatsnew", "coach", "multiplayer", "dina"]);
const ENABLE = fs.readdirSync(path.join(__dirname, "..", "..", "3d", "js", "features"), { withFileTypes: true })
  .filter(d => d.isDirectory() && !QUIET.has(d.name)).map(d => d.name).concat(["all"]).join(",");

/** Poll a game expression until truthy (no failed check on a timeout — the caller decides). */
async function waitFor(t, code, frames = 600) {
  for (let i = 0; i < frames; i += 6) { if (await t.game(code).catch(() => false)) return true; await t.frames(6); }
  return false;
}
/** Clear any dialog: rows matching `prefer` first, else the first row that isn't a "no"; plain lines fast-forwarded. */
async function clearDialog(t, prefer, rounds = 14) {
  const g = t.game, picked = [];
  for (let i = 0; i < rounds; i++) {
    if (!await g(`ctx.dialogOpen`)) return picked;
    const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent.trim())`);
    if (opts.length) {
      let k = opts.findIndex(o => prefer.test(o));
      if (k < 0) k = opts.findIndex(o => !/not now|no thanks|never ?mind|leave|cancel|^no\b|back/i.test(o));
      if (k < 0) k = 0;
      picked.push(opts[k].slice(0, 40));
      await t.L(`(() => { const b = document.querySelectorAll("#dialog .opt")[${k}]; if (b) { b.click(); b.click(); } return true; })()`);
    } else {
      await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward && m.dialogFastForward())`).catch(() => {});
      await t.frames(2);
      if (await g(`ctx.dialogOpen`)) await t.tap(0);
    }
    await t.frames(4);
  }
  return picked;
}

/** Where she is: { world } — the town id, or "road" (+ the highway metre). */
const whereExpr = `(() => { const T = ctx.town; return T && T.active ? T.id : "road"; })()`;

/** Every door spot standing near her (or near any of the town's named spots): [{ i, label, at, walkIn, id }] */
async function findDoors(t, opts = {}) {
  return t.game(`(() => {
    const F = ctx.foot.debug.F, list = ctx.foot.spots(), out = [], keep = F.pos.clone(), car = ctx.car, k0 = { s: F.s, d: F.d, cs: car.s, cd: car.d, cx: car.pos.x, cz: car.pos.z };
    // (a spot asks "near her?" by her feet, her car anchor or her road metre: move all of them)
    const t0 = ctx.time;
    const put = (x, z) => { ctx.time += 0.25;      // (a spot that caches "the nearest front" for 0.2 s of game time looks again)
 F.pos.set(x, 0.05, z); car.pos.set(x, 0, z); const n = ctx.world.road.nearest(x, z, F.s, {}); F.s = car.s = n.s; F.d = car.d = n.d; };
    const probes = [{ x: keep.x, z: keep.z }];
    const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S.T;
    if (T && T.spots) for (const name of Object.keys(T.spots)) { const sp = ctx.town.spot(name); if (sp) probes.push({ x: sp.x, z: sp.z }); }
    for (const p of ${JSON.stringify(opts.probes || [])}) probes.push(p);
    // (strangers' front doors — features/homes' own list: a few lived-in houses, her at each door's step)
    const HS = ctx.homes && ctx.homes.debug && ctx.homes.debug.HS;
    if (HS && HS.homes) for (const h of HS.homes.filter(h => !h.special).slice(0, ${opts.homes != null ? opts.homes : 3})) if (h.ap) probes.push({ x: h.ap.x + (h.ap.nx || 0) * 0.6, z: h.ap.z + (h.ap.nz || 0) * 0.6 });
    // (a spot that follows the NEAREST front — storefronts, homes, player shops — answers for one front at a time: walk a
    //  probe down both pavements of every street of the town's plan, 8 m apart)
    const PLm = window.__dsPlan;
    if (T && PLm && PLm.PL.STREETS.length) for (const st of PLm.PL.STREETS) {
      for (let a = st.a0; a <= st.a1; a += ${opts.step || 8}) { const fr = st.front ? st.front - 1 : PLm.WALK; for (const dd of [-fr, fr]) { const o = PLm.streetPoint(st, a, dd, {}), w = PLm.toWorld(o.x, o.z, {}); probes.push({ x: w.x, z: w.z }); } }
    }
    const seen = new Map(), perSpot = ${opts.perSpot || 12};
    for (const pr of probes) {
      put(pr.x, pr.z);
      list.forEach((s, i) => {
        let at = null, lab = "", wi = null, isDoor = false;
        try { at = s.pos ? s.pos() : (s.x != null ? s : null); isDoor = !!(s.door || s.walkIn) || s.short === "HOUSE"; } catch (e) { return; }
        if (!isDoor || !at || !isFinite(at.x) || !isFinite(at.z)) return;
        if (out.some(o => o.i === i && Math.hypot(o.at.x - at.x, o.at.z - at.z) < 1.5)) return;
        if ((seen.get(i) || 0) >= (s.short === "HOUSE" ? ${opts.homes != null ? opts.homes : 3} : perSpot)) return;
        seen.set(i, (seen.get(i) || 0) + 1);
        if (Math.hypot(at.x - pr.x, at.z - pr.z) > ${opts.radius || 400}) return;
        try { lab = typeof s.label === "function" ? s.label() : (s.label || ""); } catch (e) { lab = ""; }
        try { wi = s.walkIn || null; } catch (e) { wi = null; }
        let wid = null; try { wid = wi ? (typeof wi.id === "function" ? wi.id() : wi.id) : null; } catch (e) {}
        out.push({ i, label: String(lab || s.short || "door").slice(0, 60), short: s.short || "", at: { x: at.x, z: at.z, nx: at.nx, nz: at.nz, ux: at.ux, uz: at.uz }, walkIn: !!wi, id: wid });
      });
    }
    // (the fine grid: door spots nobody found yet, over the whole plan every ${opts.grid || 5} m — a door behind a campus wall,
    //  off the streets, that only answers within a few metres: the sem in Jerusalem)
    const left = list.map((s, i) => i).filter(i => { const s = list[i]; let d = false; try { d = !!(s.door || s.walkIn); } catch (e) {} return d && !out.some(o => o.i === i); });
    if (T && PLm && left.length && ${opts.grid !== 0}) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const st of PLm.PL.STREETS) for (const a of [st.a0, st.a1]) for (const dd of [-(st.front || 12) - 30, (st.front || 12) + 30]) { const o = PLm.streetPoint(st, a, dd, {}); x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
      for (const q of (ctx.town.def && ctx.town.def.squares) || []) { const r = q.r || 0; x0 = Math.min(x0, q.r ? q.x - r : q.x0); x1 = Math.max(x1, q.r ? q.x + r : q.x1); z0 = Math.min(z0, q.r ? q.z - r : q.z0); z1 = Math.max(z1, q.r ? q.z + r : q.z1); }
      const G = ${opts.grid || 5};
      for (let lx = x0; lx <= x1; lx += G) for (let lz = z0; lz <= z1; lz += G) {
        const w = PLm.toWorld(lx, lz, {}); put(w.x, w.z);
        for (const i of left) {
          if (out.some(o => o.i === i)) continue;
          const s = list[i]; let at = null, lab = "", wi = null;
          try { at = s.pos ? s.pos() : null; if (!at || !(s.door || s.walkIn)) continue; lab = typeof s.label === "function" ? s.label() : (s.label || ""); wi = s.walkIn || null; } catch (e) { continue; }
          if (!isFinite(at.x)) continue;
          let wid = null; try { wid = wi ? (typeof wi.id === "function" ? wi.id() : wi.id) : null; } catch (e) {}
          out.push({ i, label: String(lab || s.short || "door").slice(0, 60), short: s.short || "", at: { x: at.x, z: at.z, nx: at.nx, nz: at.nz, ux: at.ux, uz: at.uz }, walkIn: !!wi, id: wid, grid: true });
        }
      }
    }
    ctx.time = t0;
    F.pos.copy(keep); F.s = k0.s; F.d = k0.d; car.s = k0.cs; car.d = k0.cd; car.pos.set(k0.cx, 0, k0.cz);
    return out;
  })()`);
}

/** The second pass: door spots that answered nothing to the instant probe (their "nearest" is picked in a per-frame
 *  hook — features/homes, decor, player shops) — she stands at points down every street for a few frames each. */
async function frameProbe(t, found, opts = {}) {
  const g = t.game;
  const pts = await g(`(() => { const P = window.__dsPlan, out = []; if (!P || !ctx.town || !ctx.town.active) return out;
    for (const st of P.PL.STREETS) for (let a = st.a0; a <= st.a1; a += ${opts.frameStep || 22}) { const fr = st.front ? st.front - 1 : P.WALK; for (const dd of [-fr, fr]) { const o = P.streetPoint(st, a, dd, {}), w = P.toWorld(o.x, o.z, {}); out.push({ x: w.x, z: w.z }); } }
    return out; })()`);
  const want = await g(`ctx.foot.spots().map((s, i) => i).filter(i => { const s = ctx.foot.spots()[i]; let d = false; try { d = !!(s.door || s.walkIn) || /HOME|HOUSE|SHOP|FRIEND|OFFICE|STORE|DOOR/i.test(s.short || ""); } catch (e) {} return d && !${JSON.stringify(found.map(f => f.i))}.includes(i); })`);
  if (!want.length) return [];
  const out = [], per = new Map();
  for (const p of pts) {
    await g(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(${p.x}, ${p.z}, F.s, {}); F.pos.set(${p.x}, 0.05, ${p.z}); F.lulu.obj.position.copy(F.pos); F.vel.set(0, 0, 0); F.s = ctx.car.s = n.s; F.d = ctx.car.d = n.d; ctx.car.pos.set(${p.x}, 0, ${p.z}); return true; })()`);
    await t.frames(3);
    const hits = await g(`(() => { const L = ctx.foot.spots(), r = []; for (const i of ${JSON.stringify(want)}) { const s = L[i]; let at = null, door = false, lab = "", wi = null; try { at = s.pos ? s.pos() : null; door = !!(s.door || s.walkIn); lab = typeof s.label === "function" ? s.label() : (s.label || ""); wi = s.walkIn || null; } catch (e) { continue; }
      if (!door || !at || !isFinite(at.x)) continue; let wid = null; try { wid = wi ? (typeof wi.id === "function" ? wi.id() : wi.id) : null; } catch (e) {}
      r.push({ i, label: String(lab || s.short || "door").slice(0, 60), short: s.short || "", at: { x: at.x, z: at.z, nx: at.nx, nz: at.nz, ux: at.ux, uz: at.uz }, walkIn: !!wi, id: wid }); } return r; })()`);
    for (const h of hits) {
      if ((per.get(h.i) || 0) >= (opts.perSpotFramed || 3)) continue;
      if (out.some(o => o.i === h.i && Math.hypot(o.at.x - h.at.x, o.at.z - h.at.z) < 1.5)) continue;
      per.set(h.i, (per.get(h.i) || 0) + 1); out.push(h);
    }
  }
  return out;
}

/** Where did a way out leave her? The sweep's one check: on foot, walking, within `near` m of `at`, in `world`, on ground
 *  (unstuck's badNow() silent), unstuck's rescue not fired since u0, the camera near + finite. → { probs: [], dist, A } */
async function outProbs(t, { at, world, u0 = null, near = NEAR, out = true }) {
  const A = await t.game(`(() => { const F = ctx.foot.debug.F, c = ctx.camera && ctx.camera.position, U = ctx.unstuck && ctx.unstuck.debug;
    return { st: L3.state, phase: F && F.phase, x: F ? F.pos.x : null, z: F ? F.pos.z : null, world: ${whereExpr}, bad: U && U.badNow ? U.badNow() : null,
      cam: c && F ? Math.hypot(c.x - F.pos.x, c.z - F.pos.z) : -1, camOk: !!c && isFinite(c.x) && isFinite(c.y) && isFinite(c.z),
      unstuck: window.__unstuckN || 0 }; })()`);
  const dist = A.x == null || !at ? NaN : Math.hypot(A.x - at.x, A.z - at.z), probs = [];
  if (!out || A.st !== "footRun") probs.push(`state ${A.st}`);
  if (A.phase && A.phase !== "walk") probs.push(`phase ${A.phase}`);
  if (A.x == null) probs.push("not on foot");
  if (world && A.world !== world) probs.push(`world ${A.world} (went in from ${world})`);
  if (at && !(dist < (near || NEAR))) probs.push(`${dist.toFixed(1)} m from the door`);
  if (A.bad) probs.push(`unstuck says ${A.bad}`);
  if (u0 != null && A.unstuck !== u0) probs.push("unstuck's rescue fired");
  if (!A.camOk || A.cam < 0 || A.cam > 14) probs.push(`camera ${A.cam && A.cam.toFixed ? A.cam.toFixed(1) : A.cam} m off`);
  return { probs, dist, A };
}
/** Count unstuck's automatic rescues from now on (window.__unstuckN). */
const countRescues = t => t.game(`(window.__unstuckN = window.__unstuckN || 0, window.__unstuckHook || (window.__unstuckHook = import("./js/core/ctx.js").then(m => m.on("unstuck", () => window.__unstuckN++))), true)`);

/** Put her on foot at x, z (facing along fx, fz), the road frame + camera with her, and let `frames` pass. */
async function standAt(t, x, z, fx = 0, fz = 1, frames = 24) {
  await t.game(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(${x}, ${z}, F.s, {}); F.phase = "walk"; F.script = null; F.vel.set(0, 0, 0); F.pos.set(${x}, 0.05, ${z});
    F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(${fx}, ${fz}); F.s = ctx.car.s = n.s; F.d = ctx.car.d = n.d; ctx.car.pos.set(${x}, 0, ${z}); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
  await t.frames(frames);
}
/** The ✋ spots answering within `r` m of where she stands whose label / short matches rx — in the shape sweep() takes
 *  ({ doors }): for the doors that only exist once something is set up (her house, her shop, an office…). */
async function spotsHere(t, rx, r = 6) {
  return t.game(`(() => { const F = ctx.foot.debug.F, rx = ${rx}, out = [];
    ctx.foot.spots().forEach((s, i) => { let at = null, lab = "", wi = null, wid = null;
      try { at = s.pos ? s.pos() : (s.x != null ? s : null); if (!at || !(Math.hypot(at.x - F.pos.x, at.z - F.pos.z) < ${r})) return; lab = String((typeof s.label === "function" ? s.label() : s.label) || s.short || ""); wi = s.walkIn || null; } catch (e) { return; }
      if (!rx.test(lab) && !rx.test(s.short || "")) return;
      try { wid = wi ? (typeof wi.id === "function" ? wi.id() : wi.id) : null; } catch (e) {}
      out.push({ i, label: lab.slice(0, 60), short: s.short || "", at: { x: at.x, z: at.z, nx: at.nx, nz: at.nz, ux: at.ux, uz: at.uz }, walkIn: !!wi, id: wid }); });
    return out; })()`);
}

/**
 * Sweep the doors where she stands now. ctx = { world (label), prefer (RegExp for "go in" rows), skip (RegExp on
 * labels), only (RegExp), doors (a ready list — spotsHere(); no probing), prep (code run before each door), max }. → { done, wrong, unreached }
 */
async function sweep(t, ctx0 = {}) {
  const g = t.game;
  const prefer = ctx0.prefer || /go in|come in|enter|walk in|visit|knock|step in|head in|inside|look around|browse|yes|sure|ok/i;
  const world0 = await g(whereExpr);
  await t.L(`import("./js/features/town/plan.js").then(m => { window.__dsPlan = m; return true; })`).catch(() => {});
  let doors = ctx0.doors || await findDoors(t, ctx0);
  if (!ctx0.noFrameProbe && !ctx0.doors) { const more = await frameProbe(t, doors, ctx0); doors = doors.concat(more); }
  // (DOORSWEEP_ONLY=<regex on the door's label>: just those — e.g. DOORSWEEP_ONLY=kollege)
  const only = ctx0.only || (process.env.DOORSWEEP_ONLY ? new RegExp(process.env.DOORSWEEP_ONLY, "i") : null);
  doors = doors.filter(d => (!ctx0.skip || !ctx0.skip.test(d.label)) && (!only || only.test(d.label)));
  console.log(`  · ${ctx0.world || world0}: ${doors.length} doors — ${doors.map(d => d.label.replace(/\s+/g, " ")).join(" · ")}`);
  const R = { done: [], wrong: [], unreached: [] };
  await countRescues(t);
  for (const d of doors.slice(0, ctx0.max || 999)) {
    const name = `${ctx0.world || world0} · ${d.label.replace(/\s+/g, " ")}`;
    // back to a clean walk in this world
    if (await g(`L3.state`) !== "footRun") { await clearDialog(t, /leave|bye|out|ok/i); await waitFor(t, `L3.state === "footRun"`, 300); }
    if (await g(`L3.state`) !== "footRun" || await g(whereExpr) !== world0) { R.unreached.push(`${name}: the sweep lost its footing (${await g(`L3.state`)}, ${await g(whereExpr)})`); break; }
    if (ctx0.prep) await g(ctx0.prep);
    // stand on the step, facing the door
    const n = d.at.nx != null ? { x: d.at.nx, z: d.at.nz } : null;
    const P = await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(d.at)}, n = ${JSON.stringify(n)};
      const x = n ? a.x + n.x * 0.4 : a.x, z = n ? a.z + n.z * 0.4 : a.z;
      F.phase = "walk"; F.script = null; F.vel.set(0, 0, 0); F.pos.set(x, 0.05, z); F.lulu.obj.position.copy(F.pos);
      { const nn = ctx.world.road.nearest(x, z, F.s, {}); F.s = ctx.car.s = nn.s; F.d = ctx.car.d = nn.d; ctx.car.pos.set(x, 0, z); }
      if (n) F.lulu.obj.rotation.y = Math.atan2(-n.x, -n.z);
      if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
      return { x, z }; })()`);
    await t.frames(8);
    const u0 = await g(`window.__unstuckN`);
    // in: the doorway (walk-in doors — the way a player goes in) or the ✋
    let how = "✋";
    const before = await g(`L3.state`);
    if (d.walkIn && d.id) await waitFor(t, `(() => { const R = ctx.interiors && ctx.interiors[${JSON.stringify(d.id)}]; if (!R || !R.ready) return true; if (R.ready()) return true; if (R.warm) R.warm(); return false; })()`, 600);
    if (d.walkIn && n && !ctx0.noWalk) {
      how = "walked in";
      await g(`(ctx.foot.debug.F.camFree = false, true)`);
      // push the stick AT the door: the road frame's yaw → which stick direction is "toward -n"
      const st = await g(`(() => { const F = ctx.foot.debug.F, h = (ctx.cam && ctx.cam.free && F.camFree) ? ctx.cam.free.yaw : F.h, fx = Math.sin(h), fz = Math.cos(h), n = ${JSON.stringify(n)};
        const wx = -n.x, wz = -n.z; /* w = f * -my - r * mx  with r = (fz, -fx)… solve: mx, my */ const my = -(wx * fx + wz * fz), mx = -(wx * fz - wz * fx); return { mx, my }; })()`);
      await t.stick(st.mx, st.my);
      const w0 = await g(`ctx.foot.debug.F.walkInT || -1`);
      const went = await waitFor(t, `L3.state !== "footRun" || ctx.dialogOpen || (ctx.foot.debug.F && (ctx.foot.debug.F.walkInT || -1) !== ${w0})`, 120);
      await t.stick(0, 0);
      if (!went) {
        how = "✋ (walking in didn't take)";
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${P.x}, 0.05, ${P.z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); if (${JSON.stringify(n)}) F.lulu.obj.rotation.y = Math.atan2(-(${n ? n.x : 0}), -(${n ? n.z : 0})); return true; })()`);
        await t.frames(12);
      }
    }
    if (how !== "walked in" && await g(`L3.state === "footRun" && !ctx.dialogOpen`)) {
      // the real ✋: the prompt is THIS door → press it (✕ on the pad); else the spot's own act() (said in the line)
      const mine = await g(`(() => { const pr = ctx.foot.debug.interactables(); return !!(pr && pr.ent === ctx.foot.spots()[${d.i}]); })()`);
      if (mine) { await t.tap(0); if (!how.startsWith("✋")) how = "✋"; }
      else {
        how = how.replace(/^✋/, "act()");
        await g(`(() => { const s = ctx.foot.spots()[${d.i}]; try { s.act(); } catch (e) { window.__actErr = String(e); } return true; })()`);
      }
    }
    let picked = [];
    for (let k = 0; k < 6; k++) {
      if (await waitFor(t, `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, 60)) break;
      if (await g(`ctx.dialogOpen`)) picked = picked.concat(await clearDialog(t, prefer));
      else if (await g(`L3.state === "footRun"`) && k >= 2) break;
    }
    const inside = await waitFor(t, `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, ctx0.loadFrames || 900);
    if (!inside) {
      const st = await g(`L3.state`);
      const said = await g(`((ctx.G && ctx.G.hint) || "") + ""`).catch(() => "");
      R.unreached.push(`${name}: didn't go in (${how}; state ${st}${picked.length ? "; rows " + picked.join(" › ") : ""}${said ? "; " + said.slice(0, 60) : ""})`);
      if (st !== "footRun") { await clearDialog(t, /leave|bye|out|ok/i); if (await g(`L3.state === "interior" && window.__interiors && __interiors.room`)) await g(`(__interiors.room.leave(), true)`); await waitFor(t, `L3.state === "footRun"`, 600); }
      // (where did a failed entry leave her? the same checks — a "no" must never move her to the highway either)
      if (await g(whereExpr) !== world0) R.wrong.push(`${name}: a door that said no moved her to ${await g(whereExpr)}`);
      continue;
    }
    const room = await g(`__interiors.room.def.id`);
    await t.frames(15);
    // out: the room's own exit
    await g(`(window.__interiors.room.leave(), true)`);
    for (let k = 0; k < 40 && await g(`L3.state`) !== "footRun"; k++) { if (await g(`ctx.dialogOpen`)) await clearDialog(t, /leave|bye|go|out|yes|ok/i, 3); await t.frames(6); }
    const out = await waitFor(t, `L3.state === "footRun"`, 900);
    await t.frames(30);
    for (let k = 0; k < 30 && await g(`!!(ctx.foot.debug.F && ctx.foot.debug.F.phase === "script")`); k++) await t.frames(6);      // (a way out that is played: up the bunker's ladder)
    let wall = await unseen(t); if (wall) { await t.frames(40); wall = await unseen(t); }
    const { probs, dist } = await outProbs(t, { at: d.at, world: world0, u0, near: ctx0.near, out });
    if (wall && out) probs.push(`she isn't in the picture: ${wall}`);
    const line = `${name} [${room}, ${how}]: back out at the door (${dist.toFixed(1)} m)`;
    t.check(line, probs.length === 0, probs.join(", "));
    (probs.length ? R.wrong : R.done).push(probs.length ? `${name} [${room}]: ${probs.join(", ")}` : `${name} [${room}]`);
  }
  if (R.unreached.length) console.log(`  · ${ctx0.world || world0}: NOT REACHED (listed, not failed):\n      ${R.unreached.join("\n      ")}`);
  console.log(`  · ${ctx0.world || world0}: ${R.done.length} doors right, ${R.wrong.length} wrong, ${R.unreached.length} not reached`);
  return R;
}

/** Is there a wall between the lens and her, at her knees, her heart and her head? → its name, or "". (What is cut away between the two — trees,
 *  the walls of a town: a material with `see…` in its key — is no wall; nor is a sprite or thin glass.) Out of the TKA Hotel, the highway's school and
 *  three doors of the campus the lens stood inside the building: the whole picture was one flat color. */
async function unseen(t) {
  return t.L(`(() => { const c = __lulu3d.ctx, o = c.foot && c.foot.obj; if (__lulu3d.state !== "footRun" || !o) return ""; const T = c.THREE, r = new T.Raycaster(), eye = c.camera.position.clone(), hit = [];
    for (const h of [0.5, 1.1, 1.6]) { const to = o.position.clone(); to.y += h; const d = to.sub(eye), L = d.length(); r.set(eye, d.normalize()); r.camera = c.camera; r.far = L - 0.5;
      const q = r.intersectObjects([c.scene], true).find(x => { for (let p = x.object; p; p = p.parent) if (!p.visible || p === o) return false; if (x.object.isSprite || x.object.isPoints || x.object.isLine) return false; const m = [].concat(x.object.material)[0]; if (!m || (m.transparent && m.opacity < 0.6) || m.colorWrite === false) return false; let k = ""; try { k = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : ""; } catch (e) { /* none */ } return !/see/i.test(k + String(m.onBeforeCompile || "")); });
      if (!q) return ""; hit.push((q.object.name || (q.object.parent && q.object.parent.name) || q.object.type) + "@" + q.distance.toFixed(1)); }
    return hit.join(" "); })()`);
}

/** Into a town (the way the doors test does it), stopped, then on foot. */
async function intoTown(t, id) {
  const g = t.game;
  if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
  if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
  if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); }
  await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
  if (!await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id}'s models load`, 120000)) return false;
  await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
  if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(id)}`, `into ${id}`, 10000)) return false;
  return onFoot(t);
}
async function onFoot(t) {
  const g = t.game;
  if (await g(`L3.state`) !== "footRun") {
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    if (!await t.until(`__lulu3d.state === "footRun"`, "out on foot", 20000)) return false;
  }
  await g(`(ctx.foot.debug.F.phase = "walk", true)`);
  await t.frames(20);
  return true;
}
/** The calm, fixed world every sweep runs in: noon, clear, no traffic, the law asleep, open hours, money for a fee. */
const CALM = `(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false,
  ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)),
  ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()),
  ctx.wallst && ctx.wallst.debug && (ctx.wallst.debug.MKT.force.hour = 10.5, ctx.wallst.debug.MKT.force.shut = false), true)`;

module.exports = { ENABLE, sweep, unseen, outProbs, countRescues, standAt, spotsHere, whereExpr, findDoors, intoTown, onFoot, clearDialog, waitFor, CALM, NEAR };
