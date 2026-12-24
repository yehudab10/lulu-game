// What the station's tests share (features/iltrouble): a page that starts in an Israeli town, talking through a dialog, walking in the room.
exports.base = (town = "jerusalem", o = {}) => Object.assign({ viewport: { width: 844, height: 390 }, hasTouch: true,
  query: `&enable=iltrouble,ilbeach,atmos,abroad,jerusalem,telaviv,interiors,town,foot,world,places,homes,phone,pins,law,ilhotel,soldiers,useit,perks&randomCalls=0&abroad=il&town=${town}`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } } }, o);
exports.kit = (t, town = "jerusalem") => {
  const g = t.game, D = "ctx.iltrouble.debug", K = { D };
  K.boot = async () => {
    await t.L(`import("./js/core/ctx.js").then(m => { window.__free = []; window.__caught = []; m.on("iltrouble:free", e => __free.push(e)); m.on("iltrouble:caught", e => __caught.push(e)); return true; })`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    t.check(`on foot in ${town}`, await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 150000));
    await g(`(ctx.il.IL.force = { day: 2, hour: 12 }, 1)`); await t.frames(20);
  };
  K.S = k => g(`${D}.S${k ? "." + k : ""}`);
  K.has = re => t.L(`__lulu3d.ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`);
  K.choice = () => t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`);
  /** The next line, please (never a choice: a press could land on one that has just opened). */
  K.line = () => t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen() && !m.isChoiceOpen()) m.dialogFastForward(); return 1; })`);
  /** Tap through lines until a choice with `re` is up, then take it. */
  K.answer = async (re, n = 60) => { for (let i = 0; i < n; i++) { if (await K.has(re)) { for (let k = 0; k < 20 && await K.has(re); k++) { await t.click(re); await t.frames(6); } return true; } await K.line(); await t.frames(5); } return false; };
  /** Take the first choice every time until `done` (code) holds. */
  K.through = async (done, n = 160, pick = 0) => { for (let i = 0; i < n; i++) { if (await g(done)) return true; if (await g(`!!ctx.dialogOpen`)) { if (await K.choice()) await t.L(`(() => { const b = [...document.querySelectorAll("#dialog button.opt")]; const q = b[Math.min(${pick}, b.length - 1)]; if (q) q.click(); return 1; })()`); else await K.line(); } await t.frames(6); } return !!(await g(done)); };
  K.inside = () => t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "ilstation"`, "in the station", 60000);
  K.outside = () => t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk" && !document.querySelector("#abroadCard.on")`, "on the street", 90000);
  K.caught = async (o = {}) => { const ok = await g(`ctx.iltrouble.caught(${JSON.stringify(Object.assign({ what: "selling Row A of a free beach", who: "Nachum", cost: 80 }, o))})`); await K.inside(); return ok; };
  /** Through the questions to "how do we finish this?" (the choice is up). */
  K.toMenu = () => (async () => { for (let i = 0; i < 160; i++) { if (await K.has(/see the judge/)) return true; if (await g(`!!ctx.dialogOpen`)) { if (await K.choice()) await t.L(`(() => { const b = document.querySelector("#dialog button.opt"); if (b) b.click(); return 1; })()`); else await K.line(); } await t.frames(6); } return false; })();
  K.at = async (x, z, ry = 0) => { await g(`(() => { const o = __interiors.room.lulu.obj; o.position.x = ${x}; o.position.z = ${z}; o.rotation.y = ${ry}; if (ctx.cam.free) ctx.cam.free.yaw = ${ry}; return 1; })()`); await t.frames(4); };
  K.hot = id => g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "${id}"); r.use(h); return 1; })()`);
  K.idle = () => K.through(`!ctx.dialogOpen && !(__interiors.room && __interiors.room.busy)`);
  K.put = async (x, z, h = 0, n = 20) => { await t.L(`import("./js/features/iltrouble/state.js").then(m => m.putHer(${x}, ${z}, ${h}))`); await t.frames(n); };
  return K;
};
