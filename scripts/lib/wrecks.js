// What the wreck tests and pictures share: the save, the page's features, a house that has fallen down, walking in, a hot, talking through a dialog.
exports.base = (o = {}) => Object.assign({ viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&enable=wrecks,interiors,town,foot,world,places,realestate,homes,react,phone,storefronts,pins,law,connect,talk,highlife",
  save2d: { totalCoins: 9000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } } }, o);
exports.kit = t => {
  const g = t.game, D = "ctx.wrecks.debug", RT = "__interiors.room", K = { D, RT };
  K.boot = async () => {
    await t.click(/PLAY/); t.check("▶ PLAY → in the world", await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000));
    await t.until(`!!(__lulu3d.ctx.wrecks && __lulu3d.ctx.wrecks.debug.candidates().length > 5)`, "the town stands", 60000);
    await g(`(${D}.WR.force.holy = false, 1)`); await t.frames(10);
  };
  /** A house falls down; more: JS on `o`, the offer, before anything is drawn. */
  K.fall = async (more = "") => { await g(`(() => { ${D}.S.offer = null; const o = ${D}.fall(); ${more}; ${D}.street.F.key = ""; return !!o; })()`); await t.frames(20); return g(`${D}.S.offer && ${D}.S.offer.id`); };
  /** She stands u along the street, d out from the front walk of door id, looking at the house. */
  K.at = async (id, u, d, n = 40) => { await g(`(() => { const r = ctx.realestate.home("${id}"), q = ${D}.street.at(r, ${u}, ${d}), p = ctx.foot.pos, a = Math.atan2(-r.nx, -r.nz); p.set(q.x, 0.05, q.z); ctx.foot.obj.position.copy(p); ctx.foot.obj.rotation.y = a; if (ctx.cam.free) ctx.cam.free.yaw = a; if (ctx.cam.snap) ctx.cam.snap(); return 1; })()`); await t.frames(n); };
  K.w = id => g(`${D}.S.mine["${id}"] || null`);
  K.buy = async () => g(`${D}.buy()`);
  K.enter = async (id, o = "{}") => { await K.at(id, 0, 0.6, 12); await g(`(${D}.street.go(ctx.realestate.home("${id}"), ${o}), 1)`); const ok = await t.until(`__lulu3d.state === "interior" && ${RT} && ${RT}.ready && ${RT}.def.id === "wreckroom"`, "inside", 40000); await t.frames(20); return ok; };
  K.leave = async () => { await g(`(ctx.dialogOpen = false, ${RT} && ${RT}.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(10); };
  K.hot = async (id, run = true, n = 8) => { await g(`(() => { const r = ${RT}, h = r.hots.find(x => x.id === "${id}"); r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; return 1; })()`); await t.frames(3); const l = await g(`(() => { const r = ${RT}, h = r.hots.find(x => x.id === "${id}"); if (h.enabled && !h.enabled(r)) return null; const l = typeof h.label === "function" ? h.label(r) : h.label; ${run ? "r.use(h);" : ""} return l; })()`); await t.frames(n); return l; };
  K.idle = (ms = 40000) => t.until(`!(${RT} && (${RT}.busy || ${RT}.mode))`, "her hands are free", ms);
  K.stick = js => g(`(${RT}.data.w.autoStick = ${js || "null"}, 1)`);
  K.has = re => t.L(`__lulu3d.ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`);
  K.choice = () => t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`);
  K.answer = async re => { let hit = false; for (let i = 0; i < 24; i++) { if (await K.has(re)) { hit = true; await t.click(re); await t.frames(8); } else if (hit) return true; else if (await K.choice()) await t.frames(6); else { await t.tap(0); await t.frames(6); } } return hit; };
  K.over = async (busy = `${D}.street.F.busy`) => { for (let i = 0; i < 40 && await g(`!!(ctx.dialogOpen || ${busy})`); i++) { await t.tap(0); await t.frames(8); } };
  return K;
};
