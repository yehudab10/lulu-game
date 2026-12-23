// 🚪 A ROOM MADE A LITTLE A FRAME BEHIND THE DOOR'S PICTURE (ci/polish-home; features/interiors/slices.js).
//   • sliced or all in one frame: the same room (what's in it, the ✋ spots, who's there, what she walks round, where she stands)
//   • until it's finished: the street's picture is up, nothing of the room is drawn, no "she's in", no prompt — and no step of the
//     engine's own is a long one
//   • everything she could do halfway: ☰ and back, ✋ and ○ pressed, thrown out of the room, in again straight after
//   • a room that breaks while it's being made: she is back outside, no picture stuck over the game
// (&roomslices=1: the tests' fast clock otherwise builds in one go.)
const ROOMS = ["luluHome", "bank", "police", "courthouse", "shopsBakery", "marketStore", "yeshiva", "cityhall"];
module.exports = {
  name: "roomslices",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,shops,market,yeshiva,cityhall,heist,decor,homes,usables&roomslices=1",
  save2d: { totalCoins: 500 },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/interiors/slices.js"), import("./js/core/ctx.js")]).then(([m, c]) => { window.__sl = m.SLICE; window.__in = []; c.on("interior:enter", e => window.__in.push(e.id)); return true; })`);
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
    const have = await g(`${JSON.stringify(ROOMS)}.filter(id => ctx.interiors[id])`);
    t.check(`the rooms to try are there (${have.join(", ")})`, have.length >= 6);
    const warm = id => g(`(ctx.interiors.${id}.warm(), true)`).then(() => t.until(`__lulu3d.ctx.interiors.${id}.ready()`, id + " warm", 60000));
    const go = id => g(`(window.__in.length = 0, window.__outs = 0, ctx.interiors.${id}.enter({ exit: () => { window.__outs++; L3.setState("title"); } }))`);
    const inside = id => t.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "${id}"`, "inside " + id, 60000);
    const out = async () => { await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "title"`, "out", 20000); await t.frames(4); };
    const what = () => t.L(`(() => { const r = window.__interiors.room, f = x => Math.round(x * 20) / 20; let mesh = 0, lamps = 0; r.set.scene.traverse(o => { if (o.isMesh) mesh++; if (o.isLight) lamps++; });
      return { mesh, lamps, hots: r.hots.map(h => h.id).sort().join(), cols: r.cols.length, people: r.people.map(q => q.id).sort().join(), at: [f(r.lulu.obj.position.x), f(r.lulu.obj.position.z)].join(), shown: __lulu3d.ctx.view === r.set.view, warm: r.set.scene.userData.warm }; })()`);
    const busy = () => t.L(`(() => { const r = window.__interiors.room, v = __lulu3d.ctx.view, c = document.getElementById("softCut"); return { job: !!(r && r.job), ready: !!(r && r.ready), hold: !!(v && v.hold), pic: !!c && c.style.display === "block" && +c.style.opacity === 1, told: window.__in.length, state: __lulu3d.state }; })()`);

    for (const id of have) {
      await warm(id); await g(`(window.__sl.on = false, true)`); await go(id); await inside(id); const a = await what(); await out();
      await warm(id); await g(`(window.__sl.on = true, true)`); await go(id); const b0 = await busy(); await inside(id); const b = await what(), log = await t.L(`window.__interiors.room.log`), told = await t.L(`window.__in.length`);
      t.check(`${id}: while it's made the street's picture is up, nothing of it is drawn, nobody is told`, b0.job && !b0.ready && b0.hold && b0.pic && !b0.told && b0.state === "interior", JSON.stringify(b0));
      // (a room picks its passers-by with a dice: the counts may differ by those — what a room always has may not)
      t.check(`${id}: the same room as made in one go (${b.mesh} meshes, ${b.lamps} lamps, ${b.cols} to walk round)`, Math.abs(a.mesh - b.mesh) <= Math.max(3, a.mesh * 0.04) && a.lamps === b.lamps && Math.abs(a.cols - b.cols) <= 2 && a.hots === b.hots && a.people === b.people, JSON.stringify({ a, b }));
      t.check(`${id}: she stands where she would have, the room on screen, "she's in" said once`, a.at === b.at && b.shown && b.warm && told === 1, JSON.stringify({ a: a.at, b: b.at, told }));
      t.check(`${id}: the graphics card had its share before the first picture`, ["shaders", "shapes"].every(k => log[k] > 0), JSON.stringify(log));
      await t.until(`document.getElementById("softCut").style.display === "none"`, "the picture melts", 8000);
      await out();
    }

    // ── halfway ──
    const id = have.includes("luluHome") ? "luluHome" : have[0];
    await g(`(window.__sl.ms = 0.01, true)`);          // (a step a frame: there is a halfway)
    await warm(id); await go(id); await t.frames(3); const p0 = await busy();
    await g(`(ctx.pause && ctx.pause(), true)`).catch(() => { }); await t.frames(3);
    const p1 = await t.L(`!!__lulu3d.ctx.paused`);
    if (p1) { const l0 = await t.L(`JSON.stringify(window.__interiors.room.log)`); await t.frames(5); t.check("☰ halfway: it waits", await t.L(`JSON.stringify(window.__interiors.room.log)`) === l0); await g(`(ctx.resume && ctx.resume(), true)`); }
    await t.press("interact").catch(() => { }); await t.press("back").catch(() => { });
    await inside(id);
    t.check("✋ and ○ pressed while it's made: she's in, nothing asked", p0.job && !(await t.L(`!!__lulu3d.ctx.dialogOpen`)));
    await out();

    await warm(id); await go(id); await t.frames(6); const q0 = await busy();
    await g(`(L3.setState("title"), true)`); await t.frames(2);
    const q1 = await t.L(`({ room: !!window.__interiors.room, view: !!__lulu3d.ctx.view, told: window.__in.length, cls: document.body.classList.contains("lulu-interior") })`);
    t.check("thrown out halfway: no room, no view, nobody told she was in", q0.job && !q1.room && !q1.view && !q1.told && !q1.cls, JSON.stringify({ q0, q1 }));
    await t.until(`document.getElementById("softCut").style.display === "none"`, "the picture melts then too", 8000);
    await warm(id); await go(id); await inside(id);
    t.check("…and in again straight after", (await what()).shown);
    await out();

    const err = await t.L(`(() => { const o = console.error; window.__ce = 0; window.__coe = o; console.error = (...a) => { if (/\\[interiors\\] build/.test(String(a[0]))) window.__ce++; else o(...a); }; return true; })()`);
    await g(`(() => { const r = ctx.interiors["${id}"]; window.__sl.ms = 9; return true; })()`);
    await warm(id); await go(id); await t.L(`(() => { const r = window.__interiors.room, j = r.job; let n = 0; r.job = { next() { if (++n > 5) throw new Error("test: broken room"); return j.next(); }, return() { return j.return(); } }; return true; })()`);
    await t.until(`__lulu3d.state === "title"`, "back outside", 10000);
    const e1 = await t.L(`(() => { console.error = window.__coe; return { ce: window.__ce, room: !!window.__interiors.room, view: !!__lulu3d.ctx.view, outs: window.__outs }; })()`);
    t.check("a room that breaks while it's made: back outside, once", err && e1.ce === 1 && !e1.room && !e1.view && e1.outs === 1, JSON.stringify(e1));
    await t.until(`document.getElementById("softCut").style.display === "none"`, "no picture stuck over the game", 8000);
  },
};
