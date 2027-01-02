// ⚡ ROOMS COST THE SAME EVERY TIME (ci/roomperf). Two bugs found 2026-12-05 on main, both in who draws the people in a room:
//   • a room cost ~2× the draw calls after a few others in one session (the bank 65 → 147): the skinned townspeople
//     (features/lulu/npc.js, ONE draw a person) were never forgotten when a room closed — its disposed scene kept them
//     "alive", the budget (40) filled, and from then on every room's people fell back to today's per-part figures
//     (~16 draws each). A disposed set's scene is now marked (core/sets.js) and its people drop out at once.
//   • LOW drew MORE than MEDIUM in every room: LOW's budget was 0, so LOW always had the per-part people.
// Three files, so that each is done in a few minutes: roomperf (bank, police) and roomperf2 (hospital, city hall) walk into their two rooms on MEDIUM five times round, one after the other, and check
// (two rooms are enough to fill the budget: 11 and 15 people a round, 40 in all):
//   • the 5th visit costs the same draws (± 3) and triangles as the 1st, from the same pose;
//   • nothing piles up: geometries / textures / shader programs don't grow round after round (rounds 2 → 5: at most one
//     step grows — something loads lazily once, its round depends on timing; a leak grows every round);
//   • no person fell back to the per-part figures (ctx.lulu.npc.fallback 0) after ten visits;
// roomperf3 goes through all four, once on MEDIUM and once on LOW in the same page:
//   • LOW ≤ MEDIUM in draws and triangles in each room.
// The picture is half as large each way as a phone's (nothing that's counted depends on it, and the software chip paints a quarter of the pixels). Whatever is over a limit is named.
// Numbers: "roomperf" lines in the log.
// Pictures: ROOMPERF_QA=1 writes 3d/docs/qa/roomperf-<room>-<level>-<visit>-2026-12-05.png (bank + precinct, 1st + 5th
// visit, 844×390 at deviceScaleFactor 2); ROOMPERF_Q=low plays the five rounds on LOW instead (and skips LOW ≤ MEDIUM).
const fs = require("fs"), path = require("path"), { WHO } = require("../../smooth/programs.js");
const QA = !!process.env.ROOMPERF_QA, MAINQ = process.env.ROOMPERF_Q || "medium";
// Lulu in the middle of the room facing the back wall (the same poses as roomdress.js)
const VIEWS = { police: [-1.2, 2.6, Math.PI], hospital: [0, 1.6, Math.PI], cityhall: [0, 1.6, Math.PI], bank: [-1.0, 3.4, Math.PI] };

/** ROOMS: which · ROUNDS: how often on MEDIUM · LOW: and then each of them on LOW. */
module.exports = (name, ROOMS, ROUNDS, LOW) => ({
  name,
  viewport: QA ? { width: 844, height: 390 } : { width: 422, height: 195 },
  query: "&enable=interiors,town,foot,law,places,usables",
  save2d: { totalCoins: 500 },
  fast: false,          // (it counts draws per frame)
  async run(t) {
    const g = t.game;
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    // the room's own frame: the most draw calls / triangles over a few frames of ctx.view's scene
    // (and what that was, by name: for whoever reads that it was one too many. What somebody in the room happens to be saying, a bubble over their head, isn't counted: it comes and goes)
    await t.L(`(() => { const r = __lulu3d.renderer, o = r.render.bind(r), one = r.renderBufferDirect; let L = null;
      const who = (x, m, g) => { const n = []; for (let k = x; k && n.length < 4; k = k.parent) if (k.name || !k.parent) n.push(k.name || k.type); return (n.join(" < ") || x.type) + " · " + m.type + " " + (m.name || "") + " " + Math.round((g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3) + " tris"; };
      const C = window.__lens = { at: null, still: 0 }; let said = 0;
      r.renderBufferDirect = function (c, s, g, m, x) { if (L) { if (x.isSprite) said++; else L.push(who(x, m, g)); } return one.apply(this, arguments); };
      r.render = (s, c) => { const P = window.__rp, mine = P && s === (__lulu3d.ctx.view && __lulu3d.ctx.view.scene); if (s === (__lulu3d.ctx.view && __lulu3d.ctx.view.scene)) { C.still = C.at && C.at.distanceTo(c.position) < 0.0005 ? C.still + 1 : 0; C.at = (C.at || c.position.clone()).copy(c.position); } L = mine ? [] : null; said = 0; o(s, c); if (!mine) return; const calls = r.info.render.calls - said, tris = r.info.render.triangles - 2 * said;
        P.n++; if (calls > P.calls) { P.calls = calls; P.what = L; } L = null; P.tris = Math.max(P.tris, tris); }; return true; })()`);
    const extra = (a, b) => { const B = (b && b.what || []).slice(), L = []; for (const x of a && a.what || []) { const i = B.indexOf(x); if (i < 0) L.push("+ " + x); else B.splice(i, 1); } return L.concat(B.map(x => "- " + x)).slice(0, 14).join(" | "); }, J = o => JSON.stringify(o, (k, v) => (k === "what" ? undefined : v));
    const perf = async () => {
      await t.L(`(window.__rp = { n: 0, calls: 0, tris: 0 }, true)`);
      await t.frames(20);
      return t.L(`(() => { const P = window.__rp; window.__rp = null; return P; })()`);
    };
    // (progs: every compiled shader · used: those something in the game needs right now. core/kept.js keeps the rest for the next visit, ≤ idleMax)
    const mem = () => t.L(`import("./js/core/kept.js").then(({ SHADERS }) => { const r = __lulu3d.renderer, P = r.info.programs; return { links: window.__links, geos: r.info.memory.geometries, tex: r.info.memory.textures, progs: P.length, used: P.length - SHADERS.idle, idle: SHADERS.idle, idleMax: SHADERS.idleMax,
      odd: P.filter(p => /[0-9a-f]{8}-[0-9a-f]{4}-/i.test(p.cacheKey)).length }; })`);
    const pose = ([x, z, ry]) => g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry};
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${ry}; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
    let cdp = null;
    if (QA) { cdp = await t.page.context().newCDPSession(t.page); await cdp.send("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 2, mobile: false }); await t.frames(6); }
    const SHOOT = { bank: "bank", police: "police" };
    const visit = async (room, measure, tag) => {
      await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(room)}`, `inside ${room}`, 90000);
      let pf = null;
      if (measure) { await t.frames(30); await pose(VIEWS[room]);
        // (the lens glides to its place for two seconds, and one thing after the other comes into the picture: the bank went from 50 draws to 55, and counted on the way there it was 53 or 54, with or without the head of the mop)
        await t.frames(10); await t.until("window.__lens.still >= 5", `${room}: the lens stands still`, 60000); pf = await perf();
        if (QA && tag && SHOOT[room]) { const dir = path.join(__dirname, "..", "..", "..", "3d", "docs", "qa"); fs.mkdirSync(dir, { recursive: true });
          await t.page.screenshot({ path: path.join(dir, `roomperf-${SHOOT[room]}-${tag}-2026-12-05.png`) }); } }
      else await t.frames(12);
      const npc = await g(`ctx.lulu && ctx.lulu.npc ? { live: ctx.lulu.npc.live.size, fallback: ctx.lulu.npc.fallback } : null`);
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "title"`, "back out", 30000);
      await t.frames(6);
      return pf && Object.assign(pf, { npc });
    };

    await t.frames(10);
    await quality(MAINQ);
    const first = {}, last = {}, memAt = {};
    // (every shader the graphics card is asked to make — each is a wait at the door)
    await t.L(`(() => { const P = WebGL2RenderingContext.prototype, o = P.linkProgram; window.__links = 0; P.linkProgram = function () { window.__links++; return o.apply(this, arguments); }; return true; })()`);
    // (the street around her house is still being built, a few pieces a frame: what came with it in round 3 or 5 counted as a room's leak, on a slow
    //  machine more often. First let it stand: nothing new on the card for four looks in a row)
    for (let k = 0, calm = 0, was = ""; k < 60 && calm < 4; k++) { await t.frames(45); const m = await mem(), now = [m.links, m.geos, m.tex].join(); calm = now === was ? calm + 1 : 0; was = now; if (calm === 4) console.log("roomperf: the street stands after " + (k + 1) * 45 + " frames", now); }
    for (let round = 1; round <= ROUNDS; round++) {
      const measure = round === 1 || round === ROUNDS;
      for (const room of ROOMS) {
        const pf = await visit(room, measure, measure ? `${MAINQ}-${round === 1 ? "1st" : "5th"}` : null);
        if (round === 1) first[room] = pf;
        if (round === ROUNDS) last[room] = pf;
        if (pf) console.log("roomperf", room, MAINQ, "visit", round, J(pf));
      }
      memAt[round] = await mem();
      // (what is new since the last round, by name: whose shader it is)
      const news = await t.game(`(() => { const who = ${WHO}, K = window.__progs || (window.__progs = new Set()), out = []; for (const p of L3.renderer.info.programs) if (!K.has(p)) { K.add(p); out.push(p.type + " " + p.name + " (" + p.usedTimes + ") · " + who(p)); } return out; })()`);
      if (round > 1 && news.length) console.log("roomperf new shaders in round " + round + ":\n     " + news.join("\n     "));
      console.log("roomperf memory after round", round, JSON.stringify(memAt[round]));
    }
    if (ROUNDS > 1) for (const room of ROOMS) {
      const a = first[room], b = last[room];
      t.check(`${room}: the 5th visit costs what the 1st did (${a && a.calls} → ${b && b.calls} draws, ± 3)`, !!a && !!b && Math.abs(b.calls - a.calls) <= 3, J({ a, b }) + (a && b && Math.abs(b.calls - a.calls) <= 3 ? "" : " " + extra(b, a)));
      t.check(`${room}: …and the same triangles (${a && a.tris} → ${b && b.tris}, ± 5 %)`, !!a && !!b && Math.abs(b.tris - a.tris) <= a.tris * 0.05);
    }
    if (ROUNDS > 1) {
    // (something loads lazily ONCE — a prop, a shader — in round 2, 3 or 4 depending on timing; a leak grows EVERY round)
    const steps = [2, 3, 4].map(r => ({ r, g: memAt[r + 1].geos - memAt[r].geos, x: memAt[r + 1].tex - memAt[r].tex, p: memAt[r + 1].used - memAt[r].used }));
    // (programs: ≤ 2 steps — core/warm.js compiles a material in the state it is ADDED in, and a few change state before
    //  they are drawn (a see-through wall's side, a hook set a frame later): that variant can land a round before the lazy
    //  load's; still bounded — a leak grows every round; ci/perf-nolag)
    const grew = steps.filter(d => d.g > 3 || d.x > 1), grewP = steps.filter(d => d.p > 1);
    t.check(`nothing piles up visit after visit (rounds 2 → 5: ${steps.map(d => `+${d.g} geos +${d.x} tex +${d.p} progs in use`).join(" · ")}; ≤ 1 step may grow, programs ≤ 2)`, grew.length <= 1 && grewP.length <= 2);

    // (ten rounds, 2026-12-23: 116 → 120 → 122 → 128 → 129, then 129 for five rounds, 130: a look seen for the first time, then never again)
    t.check(`the shaders kept for the next visit stay under their ceiling, none filed under a name that is new each time`, [1, 2, 3, 4, 5].every(r => memAt[r].idle <= memAt[r].idleMax && !memAt[r].odd), JSON.stringify(memAt[5]));
    // (core/kept.js holdShaders, ci/polish-engine: on main before it ~48 shaders were made again in EVERY round — the same ones, 0.15–0.6 s at each door)
    // (made − newly kept: something seen for the first time — a passer-by, a plant fading for the lens — may bring a shader of its own; the same one twice, never)
    const again = [2, 3, 4, 5].map(r => (memAt[r].links - memAt[r - 1].links) - (memAt[r].progs - memAt[r - 1].progs));
    t.check(`a room she has been in opens without making a shader it had (rounds 2–5: ${again.join(", ")} made again)`, again.every(n => n <= 0), JSON.stringify(memAt));
    }

    const fb = await g(`ctx.lulu && ctx.lulu.npc ? ctx.lulu.npc.fallback : 0`);
    t.check(`no room's people fell back to the per-part figures after ${ROOMS.length * ROUNDS} visits (${fb})`, fb === 0);
    if (LOW && MAINQ === "medium") await quality("low");
    if (LOW && MAINQ === "medium") for (const room of ROOMS) {
      const lo = await visit(room, true), md = first[room];
      console.log("roomperf", room, "low", J(lo));
      t.check(`${room}: LOW ≤ MEDIUM (${lo && lo.calls} ≤ ${md && md.calls} draws, ${lo && lo.tris} ≤ ${md && md.tris} tris)`, !!lo && !!md && lo.calls <= md.calls && lo.tris <= md.tris, lo && md && lo.calls <= md.calls && lo.tris <= md.tris ? "" : extra(lo, md));
    }
    await g(`(delete window.__interiors.force.escape, true)`);
    if (cdp) await cdp.send("Emulation.clearDeviceMetricsOverride");
    await quality("auto");
  },
});
