// 💼 CAREERS — ⚖️ THE DA'S OFFICE (the lawyer's second side, plan §6.2; roles/lawyer.js › SIDES, engine.js › sides(),
// desks.js › chooseSide / switchSide, lawshift.js with side "da"; every line: 3d/docs/qa/careers-da-lines.md):
//   • from rank 2 the courthouse clerk offers "⚖️ Pick a side" — a calm choice (defence / the DA / Not now), once
//   • the DA's titles (Assistant DA …), her greeting, the switch: free, once a real week ("too soon" said plainly)
//   • a DA shift = the same hearing in Courtroom 2B from the PROSECUTION table: she stands at it, the defendant sits at the
//     defence table with Mr. Lefkowitz (the courtroom's own suited lawyer, moved over and put back after), the DEFENCE's
//     witness on the stand; her opening / objection / closing argue FOR the charge → GUILTY! (the case's own small
//     sentence) · WARNED! · DISMISSED!; the defendant has the last word
//   • paid inside the lawyer's rank-2 band (130–170) under the career day; a DA win counts toward the bench's ten
//   • a "room" answer (no speaker: what happens) is a plain line; never a player in the dock (NPC cases only)
// + the pictures (--shots): 3d/docs/qa/careers-da-*-390x844.png / -844x390.png (copied from smoke-shots/ by hand).
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "zzdaprobe",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, LW = `ctx.careers.debug.law.LW`, REC = `ctx.careers.debug.S().roles.lawyer`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    // (the box's whole line: read again until the typewriter has stopped)
    const boxNow = () => t.L(`(() => { const d = document.querySelector("#dialog"); if (!d) return ""; const c = d.cloneNode(true); c.querySelectorAll(".opt").forEach(o => o.remove()); return c.textContent || ""; })()`);
    const boxText = async () => { let a = await boxNow(); for (let i = 0; i < 40; i++) { await t.frames(6); const b = await boxNow(); if (b === a) return b; a = b; } return a; };
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 90) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const pickText = async txt => { const o = await opts(); const k = o.findIndex(x => x.includes(txt)); if (k < 0) { t.check(`an option with "${txt}"`, false, JSON.stringify(o)); return; } await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")][${k}]; b.click(); b.click(); return true; })()`); await t.frames(6); };
    // (a line said, not a choice: wait for it to be in the box)
    const sayLine = async (re, max = 30) => { for (let i = 0; i < max; i++) { if (await hasOpts()) return ""; if (await g(`ctx.dialogOpen`)) { const tx = await boxText(); if (re.test(tx)) return tx; await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); } await t.frames(5); } return ""; };
    const shots = async (name, settle = 14) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const up1 = async name => { if (SHOTS) await t.shot(`${name}-390x844`); };
    const wide1 = async name => { if (SHOTS) await t.shot(`${name}-844x390`); };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const inLobby = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, "in the courthouse lobby", 60000);
    const closeAll = async () => { for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); } };
    const prosAt = () => t.L(`import("./js/features/law/court.js").then(async m => { const C = await m.courtStage(); return C.prosecutor.obj.position.toArray().map(v => +v.toFixed(2)); })`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    await g(`(() => { const sp = ctx.civic.spot("court"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`(ctx.civic.enter("court"), true)`);
    if (!await inLobby()) return;
    await t.frames(20);


    await g(`(() => { ${D}.hire("lawyer"); const r = ${REC}; r.rank = 2; r.sp = 12; ${D}.side.pick("lawyer", "da"); ${LW}.force.case = process.env.PCASE || "da_polka"; return true; })()`.replace("process.env.PCASE", JSON.stringify(process.env.PCASE || "da_polka")));
    await useHot("clerk"); await pickOpt(/My docket/); await pickOpt(/Start my shift/);
    await t.until(`__lulu3d.state === "placesHearing"`, "hearing", 60000);
    await opts(160);
    const list = JSON.parse(process.env.PROBE || "[]");
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
      for (let n = 0; n < list.length; n++) {
        const P = list[n][w > h ? 1 : 0];
        await t.L(`import("./js/features/places/courts.js").then(m => { const H = m.courtsDebug.H(); const V = (a) => ({ x: a[0], y: a[1], z: a[2] }); ${process.env.PSETUP || ""}; H.C.shot.set(new H.C.set.camera.position.constructor(...${JSON.stringify(P[0])}), new H.C.set.camera.position.constructor(...${JSON.stringify(P[1])}), ${P[2]}).cut(); return true; })`);
        await t.frames(12); await t.shot(`p${n}-${w}x${h}`);
      }
    }
    t.check("probe done", true);
  },
};
