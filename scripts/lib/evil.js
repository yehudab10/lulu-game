// What the evil tests share: the save, the page's features, putting her at a front / a hot, talking her way through a dialog.
exports.base = (o = {}) => Object.assign({ viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&enable=evil,interiors,town,foot,world,places,realestate,homes,react,phone,storefronts,pins,law,connect,talk,power,scandal,fedprison,secretary",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } } }, o);
exports.kit = t => {
  const g = t.game, D = "ctx.evil.debug", K = { D };
  K.boot = async () => {
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ends = []; m.on("evil:end", e => __ends.push(e)); return true; })`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → in the world", await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000));
    await t.until(`!!(__lulu3d.ctx.evil && __lulu3d.ctx.evil.debug.front.nextFront())`, "the town stands", 60000);
    await g(`(${D}.EV.force.holy = false, ${D}.EV.force.night = false, 1)`); await t.frames(20);
  };
  // u along the shops, d out toward the street, looking at the shop
  K.at = async (u, d, f = "F.nextFront()", n = 30) => { await g(`(() => { const F = ${D}.front, f = ${f}, q = F.at(f, ${u}, ${d}), p = ctx.foot.pos; p.set(q.x, 0.05, q.z); ctx.foot.obj.position.copy(p); ctx.foot.obj.rotation.y = Math.atan2(-f.nx, -f.nz); if (ctx.cam.free) ctx.cam.free.yaw = Math.atan2(-f.nx, -f.nz); return 1; })()`); await t.frames(n); };
  K.front = id => `F.frontOf("${id}")`;
  K.open = async (id, more = "") => { await g(`(() => { const f = ${D}.front.nextFront(), w = ctx.evil.open("${id}", f.id), r = ${D}.S.runs["${id}"]; ${more}; return w; })()`); await t.frames(20); };
  K.run = id => g(`${D}.S.runs["${id}"] || null`);
  K.enter = async id => { await K.at(0, 1.4, K.front(id)); await g(`(${D}.front.enter("${id}"), 1)`); return t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "evilroom"`, "inside", 40000); };
  K.leave = async () => { await g(`(ctx.dialogOpen = false, __interiors.room && __interiors.room.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(10); };
  K.hot = async (id, run = true, n = 8) => { await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "${id}"); r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; return 1; })()`); await t.frames(3); const l = await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "${id}"), l = typeof h.label === "function" ? h.label(r) : h.label; ${run ? "r.use(h);" : ""} return l; })()`); await t.frames(n); return l; };
  K.has = re => t.L(`__lulu3d.ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`);
  K.choice = () => t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`);
  K.answer = async re => { let hit = false; for (let i = 0; i < 24; i++) { if (await K.has(re)) { hit = true; await t.click(re); await t.frames(8); } else if (hit) return true; else if (await K.choice()) await t.frames(6); else { await t.tap(0); await t.frames(6); } } return false; };
  K.over = async (busy = `${D}.front.F.busy`) => { for (let i = 0; i < 40 && await g(`!!(ctx.dialogOpen || ${busy})`); i++) { await t.tap(0); await t.frames(8); } };
  return K;
};
