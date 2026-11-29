// 🔐 Safes + ✋ usables at HUMAN pace on a phone-sized touch screen (the owner's pop-up rule; the coordinator's check,
// 2026-11-29): into town, walk up to a door a few seconds later (the welcome banner long gone), ✋ → sneak in by the window,
// let the room's own hints fade, step up to the peek → the safe; then the couch → sit. At each moment: the town banner isn't
// up, at most one bubble of HERS (a second line replaces the first), and the HUD pieces don't overlap. Saves two pictures
// (smoke-shots/human-*.png).
const fs = require("fs"), path = require("path");
module.exports = {
  name: "safeshuman",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, X = `ctx.homes.debug.safes`, C = `ctx.homes.debug.VISIT.cur`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    const key = await g(`(() => { const B = ctx.homes.debug.byId; const h = ctx.homes.homes().find(x => x.status === null && ${X}.safeOf(B(x.key)) && (x.cast.includes("mom") || x.cast.includes("dad"))); return h && h.key; })()`);
    if (!key) { t.check("a house with a safe", false); return; }
    const K = JSON.stringify(key);
    await g(`(${X}.SF.force.where = "bookcase", true)`);
    // a human walks up the path: a few seconds pass first
    const h = await g(`ctx.homes.household(${K})`);
    // (household() gives the door + the path's end: out = from the door to the path)
    const ox = h.ap.x - h.door.x, oz = h.ap.z - h.door.z, ol = Math.hypot(ox, oz) || 1, nx = ox / ol, nz = oz / ol;
    await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x + nx * 6}, 0.05, ${h.ap.z + nz * 6}); ctx.foot.obj.position.copy(f); ctx.foot.obj.rotation.y = ${Math.atan2(-nx, -nz)}; if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    await t.frames(30 * 5);
    await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
    await t.frames(20);
    await t.tap(0);
    await t.until(`__lulu3d.ctx.dialogOpen`, "the door menu", 10000);
    for (let k = 0; k < 8; k++) { const ls = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent)`); if (!ls.some(x => /window/i.test(x))) break; await t.click(/Sneak in a window/); await t.frames(8); }
    if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000)) return;
    const calm = () => g(`(() => { for (const r of ${C}.V.res) { r.meter = 0; r.state = "routine"; } return true; })()`);
    // the room's own hints fade (a human looks around for a bit)
    for (let k = 0; k < 10; k++) { await calm(); await t.frames(30); }
    const bannerUp = () => t.L(`(() => { const b = document.getElementById("banner"); return !!b && !b.classList.contains("hidden") && b.offsetParent !== null; })()`);
    const herBubbles = () => g(`${C}.rt.bubbles.list.filter(b => b.at === ${C}.rt.lulu.obj && b.t > 0.2).length`);
    // HUD pieces on screen that overlap each other (the prompt, the room chip, the sneak meter, a banner, toasts)
    const overlaps = () => t.L(`(() => {
      const els = [...new Set(document.querySelectorAll("#banner, .int-chip, .hud-slot > *, #toasts > *"))].filter(e => e.offsetParent !== null && getComputedStyle(e).opacity !== "0" && getComputedStyle(e).visibility !== "hidden");
      const R = els.map(e => ({ e, id: (e.id || e.className || e.tagName).toString().slice(0, 30), r: e.getBoundingClientRect() })).filter(x => x.r.width > 4 && x.r.height > 4);
      const out = [];
      for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i].r, b = R[j].r; if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2 && !R[i].e.contains(R[j].e) && !R[j].e.contains(R[i].e)) out.push(R[i].id + " × " + R[j].id); }
      return out;
    })()`);
    // ── the peek → the safe ──
    const peek = await g(`(() => { const hh = ${C}.rt.hots.find(x => x.id === "safe_peek"); return { x: hh.x, z: hh.z }; })()`);
    await g(`(() => { const o = ${C}.rt.lulu.obj; o.position.set(${peek.x}, 0, ${peek.z} + 0.7); o.rotation.y = Math.PI; return true; })()`);
    await calm(); await t.frames(10);
    t.check("at the peek: the ✋ prompt is the peek (one prompt)", /Look under the sink|Peek|Pull out|Dig|Open the freezer/.test(await t.L(`(document.querySelector("#slot-bottom .prompt") || {}).textContent || ""`)), await t.L(`(document.querySelector("#slot-bottom .prompt") || {}).textContent || ""`));
    await t.tap(0);
    await t.frames(30 * 2);
    await calm();
    t.check("🔐 found the safe", await t.until(`!!__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.obj`, "the safe", 8000));
    t.check("…the town's welcome banner isn't up inside a house", !(await bannerUp()));
    t.check("…at most one bubble of hers at a time", (await herBubbles()) <= 1, String(await herBubbles()));
    const o1 = await overlaps();
    t.check("…no HUD pieces overlap at 844×390", o1.length === 0, JSON.stringify(o1));
    fs.mkdirSync(path.join(process.cwd(), "smoke-shots"), { recursive: true });
    await t.page.screenshot({ path: "smoke-shots/human-found.png" });
    // ── the couch → sit ──
    const cu = await g(`(() => { const u = ${C}.rt.data.usables.find(x => x.id === "couch1"); return { x: u.x, z: u.z }; })()`);
    await g(`(() => { const o = ${C}.rt.lulu.obj; o.position.set(${cu.x}, 0, ${cu.z} + 0.3); o.rotation.y = Math.PI; return true; })()`);
    await calm(); await t.frames(10);
    await t.tap(0);
    await t.frames(30 * 2);
    await calm();
    t.check("🛋️ sitting on the couch", await g(`!!${C}.rt.data.sitting`));
    t.check("…at most one bubble of hers", (await herBubbles()) <= 1);
    const o2 = await overlaps();
    t.check("…no HUD pieces overlap", o2.length === 0, JSON.stringify(o2));
    await t.page.screenshot({ path: "smoke-shots/human-sit.png" });
  },
};
