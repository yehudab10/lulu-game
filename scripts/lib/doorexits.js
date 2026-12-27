// 🚪 ci/doors, round 2 — THE OTHER WAYS OUT of a room (used by scripts/tests3d/doorexits-*.js, one file per town): the
// clock runs past closing while she's inside · Shabbos comes in while she's inside · she's thrown out · arrested inside ·
// a group starts and ends round her while she's inside · the page reloaded while she's inside. After each: on foot at the
// door she used, or exactly where the feature says — never the highway by accident (doorsweep.js › outProbs).
const S = require("./doorsweep.js");
const READY = `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`;
const WEEKDAY = "2026-11-17T11:00", FRIDAY = "2026-11-20T14:00", SHABBOS = "2026-11-20T19:30";

/** W: { town, name, door: code → {x,z,nx,nz}, rx (its ✋), room (id), calm?: code, close?: code, open?: code } */
function make(t, W) {
  const g = t.game, E = { u0: 0, at: null };
  const date = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => { m.setDate("${iso}"); const d = __lulu3d.ctx.seasons && __lulu3d.ctx.seasons.debug; if (d) d.date("${iso}"); return true; })`);
  const holy = () => g(`(() => { const d = ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); })()`);
  /** Back to a walk in this town, then in through the door's ✋. → true once she's inside. */
  async function goIn(what) {
    if (await g(`L3.state === "interior"`)) { await g(`(__interiors.room && __interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 600); }
    await S.waitFor(t, `L3.state === "footRun" && ctx.foot.phase === "walk"`, 600);
    await S.countRescues(t);
    if (await g(S.whereExpr) !== W.town) { t.check(`${what}: she's in ${W.town} to begin with`, false, await g(S.whereExpr)); return false; }
    await g(`(ctx.foot.dropChase && ctx.foot.chasing && ctx.foot.dropChase(), true)`);
    E.at = await g(W.door);
    await S.standAt(t, E.at.x + E.at.nx * 0.5, E.at.z + E.at.nz * 0.5, -E.at.nx, -E.at.nz, 40);
    let sp = []; for (let i = 0; i < 20 && !sp.length; i++) { sp = await S.spotsHere(t, W.rx); if (!sp.length) await t.frames(30); }
    if (!sp.length) { t.check(`${what}: the ✋ at ${W.name}`, false, JSON.stringify((await S.spotsHere(t, /./)).map(s => s.label))); return false; }
    E.at = Object.assign({}, E.at, { x: sp[0].at.x, z: sp[0].at.z });
    await g(`(ctx.pickup && ctx.pickup.debug.mark(), true)`);      // (she was put here, not walked: where she is gets known once a second)
    E.u0 = await g(`window.__unstuckN || 0`);
    if (await g(`(() => { const p = ctx.foot.debug.interactables(); return !!(p && p.ent === ctx.foot.spots()[${sp[0].i}]); })()`)) await t.tap(0);
    else await g(`(ctx.foot.spots()[${sp[0].i}].act(), true)`);
    for (let k = 0; k < 6 && !await S.waitFor(t, READY, 150); k++) if (await g(`ctx.dialogOpen`)) await S.clearDialog(t, /go in|come in|enter|yes|ok|up/i);
    const ok = await S.waitFor(t, READY, 900);
    if (!ok || (W.room && await g(`__interiors.room.def.id`) !== W.room)) { t.check(`${what}: inside ${W.name}`, false, await g(`L3.state + " " + (window.__interiors && __interiors.room && __interiors.room.def.id)`)); return false; }
    await t.frames(20);
    return true;
  }
  /** Out (already leaving, or by the room's own exit) → the sweep's check at the door she used. */
  async function outAtDoor(what, { leave = true } = {}) {
    if (leave && await g(`L3.state === "interior"`)) await g(`(__interiors.room.leave(), true)`);
    for (let k = 0; k < 120 && await g(`L3.state`) !== "footRun"; k++) { if (await g(`ctx.dialogOpen`)) await S.clearDialog(t, /leave|bye|go|out|yes|ok/i, 4); await t.frames(6); }
    await t.frames(40);
    const { probs, dist } = await S.outProbs(t, { at: E.at, world: W.town, u0: E.u0, near: 3.5 });
    t.check(`${W.town} · ${W.name} · ${what}: out at the door she used (${dist.toFixed(1)} m)`, probs.length === 0, probs.join(", "));
  }
  /** Through the law's scenes (or any), tapping, until she's in control again. → the states seen */
  async function through(n = 260, rx = /plead|guilty|cry|good girl|ok|leave|go/i) {
    const seen = [];
    for (let i = 0; i < n; i++) {
      const st = await g(`L3.state`); if (seen[seen.length - 1] !== st) seen.push(st);
      if ((st === "footRun" && await g(`ctx.foot.phase === "walk"`) || st === "playing") && i > 6 && seen.length > 1) break;
      if (seen.length > 1 && st === "interior" && await g(`!!(window.__interiors && __interiors.room && /^tka|terminal/.test(__interiors.room.def.id))`)) break;      // (abroad: on the plane home)
      if (await t.L(`(() => { const b = document.querySelector("#lawBail"); if (b && b.offsetParent && !b.disabled) { b.click(); return true; } return false; })()`)) { await t.frames(10); continue; }
      if (await g(`ctx.dialogOpen`)) await S.clearDialog(t, rx, 3); else await t.tap(0);
      await t.frames(10);
    }
    await t.frames(40);
    return seen;
  }

  const X = { goIn, outAtDoor, through, date, holy, E, S,
    async closing() {
      if (!await goIn("closing time")) return;
      await g(W.close || `(ctx.atmos.debug.time(ctx.daytime.clockFor(3)), true)`);
      await t.frames(240);
      await outAtDoor("closing time while she's inside");
      await g(W.open || `(ctx.atmos.debug.time("noon"), true)`);
    },
    async shabbos() {
      await date(FRIDAY); await t.frames(30);
      if (!await goIn("Shabbos coming in")) { await date(WEEKDAY); return; }
      await date(SHABBOS);
      if (W.shabbos) await g(W.shabbos);
      await t.frames(240);
      t.check(`${W.town}: it's Shabbos now, she's still inside`, await holy());
      await outAtDoor("Shabbos coming in while she's inside");
      await date(WEEKDAY); if (W.weekday) await g(W.weekday);
      await t.frames(20);
    },
    /** run: code or fn that ends in the room putting her out by itself (no leave() from the test). */
    async thrown(what, run, { self = true } = {}) {
      if (!await goIn(what)) return;
      await (typeof run === "function" ? run(X) : g(run));
      const by = await S.waitFor(t, `L3.state !== "interior"`, 900);
      if (self) t.check(`${W.town}: ${what} — the room put her out by itself`, by);
      await outAtDoor(what, { leave: !by });
      await g(`(ctx.foot.dropChase && ctx.foot.chasing && ctx.foot.dropChase(), ctx.law && ctx.law.clearHeat && ctx.law.clearHeat("test", { lowKey: false }), ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
      await t.frames(20);
    },
    /** ends(A) → "" when she ended where the law / the region says. */
    async arrested(ends) {
      if (!await goIn("arrested inside")) return;
      await g(`(ctx.law.hold && ctx.law.hold(0), ctx.law._dbg && (ctx.law._dbg.FORCE.verdict = "dismissed", ctx.law._dbg.FORCE.quietCourt = true), ctx.law.arrest(["TRESPASSING"], { onFoot: true, x: ctx.car.pos.x, z: ctx.car.pos.z, h: 0 }), true)`);
      const seen = await through();
      const A = await g(`({ st: L3.state, room: L3.state === "interior" && __interiors.room ? __interiors.room.def.id : null, town: ctx.town.active ? ctx.town.id : null, foot: !!ctx.foot.active, x: ctx.foot.active ? ctx.foot.pos.x : ctx.car.pos.x, z: ctx.foot.active ? ctx.foot.pos.z : ctx.car.pos.z, prec: (() => { const p = ctx.town.active && ctx.civic && ctx.civic.spot("precinct"); return p ? { x: p.x, z: p.z } : null; })(), court: (() => { const p = ctx.town.active && ctx.civic && ctx.civic.spot("court"); return p ? { x: p.x, z: p.z } : null; })() })`);
      const why = ends(A);
      t.check(`${W.town} · ${W.name} · arrested inside: she ends where the law says (${seen.join(" › ")} → ${A.room || A.town || "THE HIGHWAY"})`, !why, `${why} ${JSON.stringify(A)}`);
      await g(`(ctx.law.hold && ctx.law.hold(99999), true)`);
    },
    /** Alone: she opens a group while inside, then it ends while she's inside; the room stays round her both times. */
    async group() {
      if (!await goIn("a group round her")) return;
      const room = await g(`__interiors.room.def.id`);
      await g(`(ctx.party.hostRoam(), true)`);
      const up = await S.waitFor(t, `ctx.party.connected && ctx.party.active`, 1500);
      await t.frames(90);
      const a = await g(`({ st: L3.state, room: window.__interiors && __interiors.room ? __interiors.room.def.id : null, on: ctx.group.active })`);
      t.check(`${W.town}: opening a group while inside leaves her in the room`, up && a.on && a.st === "interior" && a.room === room, JSON.stringify(a));
      await g(`(ctx.group.leave(), true)`); await t.frames(90);
      const b = await g(`({ st: L3.state, room: window.__interiors && __interiors.room ? __interiors.room.def.id : null, on: ctx.group.active })`);
      t.check(`${W.town}: the group ending while she's inside leaves her in the room`, !b.on && b.st === "interior" && b.room === room, JSON.stringify(b));
      await outAtDoor("a group opened + left while she's inside");
      // …and a group that's still on when she walks out
      if (!await goIn("out with a group on")) return;
      await g(`(ctx.party.hostRoam(), true)`);
      await S.waitFor(t, `ctx.party.connected && ctx.party.active`, 1500); await t.frames(60);
      await outAtDoor("out of the room with the group on");
      await g(`(ctx.group.leave(), true)`); await t.frames(60);
      const { probs, dist } = await S.outProbs(t, { at: E.at, world: W.town, u0: E.u0, near: 3.5 });
      t.check(`${W.town}: she leaves the group on the street → she stays where she stands (${dist.toFixed(1)} m)`, probs.length === 0, probs.join(", "));
    },
    /** The page reloaded while she's inside → the title → ▶ PLAY: at that door again, or ends(A) → "" (where a day starts). */
    async reload(ends) {
      if (!await goIn("reload")) return;
      await t.page.reload();
      if (!await t.until(`__lulu3d.state === "title"`, `${W.town}: reloaded → the title`, 90000)) return;
      await t.frames(10);
      await t.click(/PLAY/);
      await S.waitFor(t, `(L3.state === "footRun" && ctx.foot.phase === "walk") || L3.state === "playing" || L3.state === "interior"`, 3600);
      await t.frames(60); await S.countRescues(t);
      const { probs, A } = await S.outProbs(t, {});
      const B = Object.assign(A, await g(`({ town: ctx.town.active ? ctx.town.id : null, home: (() => { const p = ctx.home && ctx.home.park; return p ? Math.hypot(ctx.car.pos.x - p.x, ctx.car.pos.z - p.z) : null; })() })`));
      // (features/pickup: ▶ PLAY takes her back where she was: outside the door she went in by)
      const back = B.town === W.town && Math.hypot(B.x - E.at.x, B.z - E.at.z) < 12;
      const why = [back ? "" : ends(B), ...probs].filter(Boolean).join(", ");
      t.check(`${W.town} · ${W.name} · the game reloaded inside, then ▶ PLAY: her day starts where it should (${B.town || "THE HIGHWAY"})`, !why, `${why} ${JSON.stringify(B)}`);
    },
  };
  return X;
}
module.exports = { make, READY, WEEKDAY, FRIDAY, SHABBOS };
