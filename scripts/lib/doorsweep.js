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
    const F = ctx.foot.debug.F, list = ctx.foot.spots(), out = [], keep = F.pos.clone();
    const probes = [{ x: keep.x, z: keep.z }];
    const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S.T;
    if (T && T.spots) for (const name of Object.keys(T.spots)) { const sp = ctx.town.spot(name); if (sp) probes.push({ x: sp.x, z: sp.z }); }
    for (const p of ${JSON.stringify(opts.probes || [])}) probes.push(p);
    for (const pr of probes) {
      F.pos.set(pr.x, 0.05, pr.z);
      list.forEach((s, i) => {
        if (!(s.door || s.walkIn) || out.some(o => o.i === i)) return;
        let at = null, lab = "", wi = null;
        try { at = s.pos ? s.pos() : (s.x != null ? s : null); } catch (e) { return; }
        if (!at || !isFinite(at.x) || !isFinite(at.z)) return;
        if (Math.hypot(at.x - pr.x, at.z - pr.z) > ${opts.radius || 400}) return;
        try { lab = typeof s.label === "function" ? s.label() : (s.label || ""); } catch (e) { lab = ""; }
        try { wi = s.walkIn || null; } catch (e) { wi = null; }
        let wid = null; try { wid = wi ? (typeof wi.id === "function" ? wi.id() : wi.id) : null; } catch (e) {}
        out.push({ i, label: String(lab || s.short || "door").slice(0, 60), short: s.short || "", at: { x: at.x, z: at.z, nx: at.nx, nz: at.nz, ux: at.ux, uz: at.uz }, walkIn: !!wi, id: wid });
      });
    }
    F.pos.copy(keep);
    return out;
  })()`);
}

/**
 * Sweep the doors where she stands now. ctx = { world (label), prefer (RegExp for "go in" rows), skip (RegExp on
 * labels), only (RegExp), prep (code run before each door), max }. → { done, wrong, unreached }
 */
async function sweep(t, ctx0 = {}) {
  const g = t.game;
  const prefer = ctx0.prefer || /go in|come in|enter|walk in|visit|knock|step in|head in|inside|look around|browse|yes|sure|ok/i;
  const world0 = await g(whereExpr);
  const doors = (await findDoors(t, ctx0)).filter(d => (!ctx0.skip || !ctx0.skip.test(d.label)) && (!ctx0.only || ctx0.only.test(d.label)));
  console.log(`  · ${ctx0.world || world0}: ${doors.length} doors — ${doors.map(d => d.label.replace(/\s+/g, " ")).join(" · ")}`);
  const R = { done: [], wrong: [], unreached: [] };
  await g(`(window.__unstuckN = window.__unstuckN || 0, window.__unstuckHook || (window.__unstuckHook = import("./js/core/ctx.js").then(m => m.on("unstuck", () => window.__unstuckN++))), true)`);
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
      if (n) F.lulu.obj.rotation.y = Math.atan2(-n.x, -n.z);
      if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
      return { x, z }; })()`);
    await t.frames(8);
    const u0 = await g(`window.__unstuckN`);
    // in: the doorway (walk-in doors — the way a player goes in) or the ✋
    let how = "✋";
    const before = await g(`L3.state`);
    if (d.walkIn && n && !ctx0.noWalk) {
      how = "walked in";
      await g(`(ctx.foot.debug.F.camFree = false, true)`);
      // push the stick AT the door: the road frame's yaw → which stick direction is "toward -n"
      const st = await g(`(() => { const F = ctx.foot.debug.F, h = (ctx.cam && ctx.cam.free && F.camFree) ? ctx.cam.free.yaw : F.h, fx = Math.sin(h), fz = Math.cos(h), n = ${JSON.stringify(n)};
        const wx = -n.x, wz = -n.z; /* w = f * -my - r * mx  with r = (fz, -fx)… solve: mx, my */ const my = -(wx * fx + wz * fz), mx = -(wx * fz - wz * fx); return { mx, my }; })()`);
      await t.stick(st.mx, st.my);
      const went = await waitFor(t, `L3.state !== "footRun" || ctx.dialogOpen`, 90);
      await t.stick(0, 0);
      if (!went || await g(`L3.state === "footRun" && !ctx.dialogOpen`)) {
        how = "✋ (walking in didn't take)";
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${P.x}, 0.05, ${P.z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return true; })()`);
      }
    }
    if (await g(`L3.state === "footRun" && !ctx.dialogOpen`)) {
      await g(`(() => { const s = ctx.foot.spots()[${d.i}]; try { s.act(); } catch (e) { window.__actErr = String(e); } return true; })()`);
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
    const A = await g(`(() => { const F = ctx.foot.debug.F, c = ctx.camera && ctx.camera.position, U = ctx.unstuck && ctx.unstuck.debug;
      return { st: L3.state, phase: F && F.phase, x: F && F.pos.x, z: F && F.pos.z, world: ${whereExpr}, bad: U && U.badNow ? U.badNow() : null,
        cam: c ? Math.hypot(c.x - F.pos.x, c.z - F.pos.z) : -1, camOk: !!c && isFinite(c.x) && isFinite(c.y) && isFinite(c.z),
        unstuck: window.__unstuckN }; })()`);
    const dist = Math.hypot(A.x - d.at.x, A.z - d.at.z);
    const probs = [];
    if (!out || A.st !== "footRun") probs.push(`state ${A.st}`);
    if (A.phase && A.phase !== "walk") probs.push(`phase ${A.phase}`);
    if (A.world !== world0) probs.push(`world ${A.world} (went in from ${world0})`);
    if (!(dist < (ctx0.near || NEAR))) probs.push(`${dist.toFixed(1)} m from the door`);
    if (A.bad) probs.push(`unstuck says ${A.bad}`);
    if (A.unstuck !== u0) probs.push("unstuck's rescue fired");
    if (!A.camOk || A.cam < 0 || A.cam > 14) probs.push(`camera ${A.cam.toFixed ? A.cam.toFixed(1) : A.cam} m off`);
    const line = `${name} [${room}, ${how}]: back out at the door (${dist.toFixed(1)} m)`;
    t.check(line, probs.length === 0, probs.join(", "));
    (probs.length ? R.wrong : R.done).push(probs.length ? `${name} [${room}]: ${probs.join(", ")}` : `${name} [${room}]`);
  }
  if (R.unreached.length) console.log(`  · ${ctx0.world || world0}: NOT REACHED (listed, not failed):\n      ${R.unreached.join("\n      ")}`);
  console.log(`  · ${ctx0.world || world0}: ${R.done.length} doors right, ${R.wrong.length} wrong, ${R.unreached.length} not reached`);
  return R;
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

module.exports = { sweep, findDoors, intoTown, onFoot, clearDialog, waitFor, CALM, NEAR };
