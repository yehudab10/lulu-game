// HER IN THE RUNNING GAME.   NODE_PATH=… node scripts/lulu/game.js <case,…> <out dir> [medium|low|high] [today]      (cases below; today = the old Lulu, to compare)
const path = require("path"), fs = require("fs"), L = require("../looktest/lib.js"), OUT = require("./outfits.js");
const [, , which = "car", dir = ".", tier = "medium", today] = process.argv; fs.mkdirSync(dir, { recursive: true });
const ENABLE = "atmos,town,world,homes,life,foot,interiors,lulu,clothes,banter,play,cars,cardoors,law";
const wear = o => `(ctx.clothes.wear(${JSON.stringify(o)}), true)`;
const OWN = [...new Set(Object.values(OUT).flatMap(o => Object.values(o)))];
/** into a room of the game (its id in ctx.interiors), her put somewhere, the lens where we want it */
const room = async (s, id, pic) => { await s.g(`(ctx.town && 0, Promise.resolve(ctx.interiors.${id}.warm ? ctx.interiors.${id}.warm() : 0).then(() => ctx.interiors.${id}.enter({ exit: () => {} })), true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, id, 60000); await L.clean(s); await s.frames(20); };
const eye = async (s, pos, look, fov = 45) => { await s.L(`import("/3d/js/core/ctx.js").then(m => { const P = window.__eye || (window.__eye = {}); Object.assign(P, { pos: ${JSON.stringify(pos)}, look: ${JSON.stringify(look)}, fov: ${fov} }); if (P.on) return; P.on = true; m.hook("prerenderView", () => { const c = __lulu3d.ctx.view && __lulu3d.ctx.view.camera; if (!c || !P.pos) return; c.position.set(...P.pos); c.lookAt(...P.look); c.fov = P.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(true); }, 100); })`); await s.frames(4); };
const put = (s, x, z, ry, pose, y = 0) => s.g(`(() => { const rt = __interiors.room, o = rt.lulu.obj; o.position.set(${x}, ${y}, ${z}); o.rotation.y = ${ry}; rt.lock = true; rt.luluPose = ${JSON.stringify(pose || {})}; return true; })()`);
const CASES = {
    async list(s) { console.log(JSON.stringify(await s.g(`Object.keys(ctx.interiors)`))); },
    async salon(s, snap) { await s.g(`(ctx.interiors.salon.enter({ exit: () => {} }), true)`); await s.until(`document.querySelector("#screenCard, .sp, .dialog, #dialog") && __lulu3d.ctx.view`, "salon", 60000); await s.frames(60); await snap("a"); for (let i = 0; i < 5; i++) { await s.page.keyboard.press("Enter"); await s.frames(25); if (i > 0) await snap("b" + i); } },
    async rooms(s, snap) { for (const id of (process.env.ROOMS || "salon").split(",")) { try { await room(s, id); await snap(id); console.log(id, JSON.stringify(await s.g(`(() => { const R = __interiors.room, o = R.lulu && R.lulu.obj; return { new: !!(o && o.userData.doll), at: o && o.position.toArray().map(v => +v.toFixed(2)), hots: R.hots.slice(0, 14).map(h => [h.id, +h.x.toFixed(1), +h.z.toFixed(1)]), olds: (() => { let n = 0; const seen = []; (R.scene || R.root || o.parent).traverse(m => { if (m.isMesh && m.material && m.material.name === "Cheek") { n++; let r = m; while (r.parent && r.parent !== R.scene && r.parent.type !== "Group") r = r.parent; seen.push(r.name); } }); return n; })() }; })()`))); await s.g(`(__interiors.room.opts.exit = () => {}, __interiors.room.finishLeave(), true)`); await s.frames(10); } catch (e) { console.log(id, String(e).slice(0, 160)); } } },
    async home(s, snap) { await room(s, "luluHome"); await snap("in"); console.log(JSON.stringify(await s.g(`__interiors.room.hots.map(h => [h.id, +h.x.toFixed(2), +h.z.toFixed(2)])`))); await s.g(`(document.querySelectorAll("#hud,#touch").forEach(e => e.style.display = "none"), true)`); },
    async car(s, snap, o = {}) {
        await s.g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await s.until(`__lulu3d.state === "playing"`, "drives", 60000); await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`); if (o.wear) await s.g(wear(o.wear)); await L.clean(s); await s.frames(40);
        for (const [n, pos, look, fov] of [["front", [0.9, 2.0, 2.3], [0.3, 1.15, -0.2], 42], ["side", [2.9, 1.9, 0.3], [0.38, 1.15, -0.3], 34], ["top", [1.3, 3.2, 1.0], [0.38, 0.9, -0.1], 38], ["back", [1.4, 2.5, -3.2], [0.3, 1.2, 0.2], 36], ["low", [1.6, 1.0, 1.9], [0.38, 1.1, -0.3], 40]]) { await L.pinCamera(s, { pos, look, fov, follow: "car" }); await s.frames(6); await snap(n); if (o.few && n === "side") break; }
        if (o.wave) for (const id of ["wave", "hands", "shades"]) { await s.L(`import("/3d/js/features/play/poses.js").then(m => (m.setPose("car", "${id}"), true))`); await s.frames(20); await L.pinCamera(s, { pos: [1.2, 1.9, 2.4], look: [0.3, 1.25, -0.2], fov: 42, follow: "car" }); await s.frames(3); await snap(id); }
        console.log(JSON.stringify(await s.g(`(() => { const d = ctx.car.driver.getObjectByName("LuluDriver"); return d ? { on: true, shapes: d.userData.doll.look.parts.map(p => p[0]), level: d.userData.doll.level } : { on: false }; })()`)));
    },
    async title(s, snap) { await s.frames(60); await snap("a"); await L.pinCamera(s, { pos: [1.2, 1.9, 2.4], look: [0.3, 1.25, -0.2], fov: 42, follow: "car" }); await s.frames(6); await snap("b"); },
    carcoat: (s, snap) => CASES.car(s, snap, { wear: OUT.camel, few: true, wave: true }), carpuffer: (s, snap) => CASES.car(s, snap, { wear: OUT.puffer, few: true }), cargelt: (s, snap) => CASES.car(s, snap, { wear: OUT.gelt, few: true }),
};
(async () => {
    for (const c of which.split(",")) {
        const s = await L.open({ query: today ? "" : "&newlulu=1", quality: tier, viewport: { width: 640, height: 420 }, scale: 1, enable: ENABLE, save2: { totalCoins: 9000 }, f: { clothes: { owned: OWN, wear: OUT[process.env.WEAR] || {} } } });
        try { await CASES[c](s, n => s.page.screenshot({ path: path.join(dir, `${c}-${n}${today ? "-today" : ""}.png`) })); } catch (e) { console.log(c, "ERR", String(e).slice(0, 300)); await s.page.screenshot({ path: path.join(dir, `${c}-err.png`) }).catch(() => {}); }
        if (s.errors.length) console.log(c, "ERRORS", s.errors.slice(0, 4).map(e => e.slice(0, 400))); await s.close();
    }
})();
