// HER IN THE RUNNING GAME.   NODE_PATH=… node scripts/lulu/game.js <case,…> <out dir> [medium|low|high] [today]      (cases below; today = the old Lulu, to compare)
const path = require("path"), fs = require("fs"), L = require("../looktest/lib.js"), OUT = require("./outfits.js");
const [, , which = "car", dir = ".", tier = "medium", today] = process.argv; fs.mkdirSync(dir, { recursive: true });
const ENABLE = "atmos,town,world,homes,life,foot,interiors,lulu,clothes,banter,play,cars,cardoors,law";
const wear = o => `(ctx.clothes.wear(${JSON.stringify(o)}), true)`;
const CASES = {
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
        const s = await L.open({ query: today ? "" : "&newlulu=1", quality: tier, viewport: { width: 640, height: 420 }, scale: 1, enable: ENABLE, save2: { totalCoins: 9000 } });
        try { await CASES[c](s, n => s.page.screenshot({ path: path.join(dir, `${c}-${n}${today ? "-today" : ""}.png`) })); } catch (e) { console.log(c, "ERR", String(e).slice(0, 300)); await s.page.screenshot({ path: path.join(dir, `${c}-err.png`) }).catch(() => {}); }
        if (s.errors.length) console.log(c, "ERRORS", s.errors.slice(0, 4).map(e => e.slice(0, 400))); await s.close();
    }
})();
