// 🧹 features/space/ways, the job: every piece of work played by a pair of hands (good ones and clumsy ones), the way out of each, then the whole ladder from the broom to the captain's seat with people saying so, the screw, a crew's day (a stand-in for the ride), quitting, being let go, coming back.
const B = "ctx.space.debug.Ways.debug";
const site = async t => {
    await t.game(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`window.__lulu3d.state === "playing"`, 60000); await t.game(`(ctx.G.invT = 9999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.space.clock.force.rest = false, true)`);
    await t.game(`${B}.stand(-38, 34)`); await t.until(`!!window.__lulu3d.ctx.space.debug.Ways.debug.LD.m`, 60000); await t.until(`window.__lulu3d.state === "footRun" && window.__lulu3d.ctx.foot.debug.F.phase === "walk"`, 60000);
    await t.game(`(window.__steps = [], ctx.on ? 0 : 0, window.__fast = n => { const F = ctx.foot.debug.F; for (let i = 0; i < n && F.script; i++) { ctx.time += 1 / 30; F.script.update(1 / 30, {}); if (F.script && F.script.camera) F.script.camera(1 / 30); } return !!F.script; }, true)`);
};
const PARTS = [
    {
        name: "space: what she plays comes when she's there, and a lost download is a person saying so",
        run: async t => {
            t.check("on the site it has come by itself", await t.game(`(() => { const L = ${B}.LD; const was = !!L.m; window.__ld = L.m; window.__get = L.get; return was; })()`));
            const shut = async () => { let said = ""; for (let i = 0; i < 40; i++) { const o = await t.game(`ctx.dialogOpen ? document.querySelector("#dialog").textContent : ""`); if (!o) { if (said) break; await t.frames(3); continue; } if (o.length > said.length) said = o; await t.game(`(document.querySelector("#dialog").click(), true)`); await t.frames(3); } return said; };
            const ask = get => t.game(`(${B}.X.quick = false, ${B}.LD.m = null, ${B}.LD.coming = null, ${B}.LD.get = ${get}, window.__r = 0, ctx.space.ways.offers("hangar").find(o => o.who === "besen").act().then(r => { window.__r = r === null ? "none" : "?"; }), true)`);
            await ask(`() => Promise.reject(new Error("no network"))`); let said = await shut(); await t.until(`window.__r === "none"`, 9000); t.check("lost: somebody says come back in a minute", /minute/.test(said), said); t.check("and nothing hangs", await t.game(`!ctx.space.ways.busy && !ctx.careers.onShift() && ctx.state === "footRun" && !ctx.foot.debug.F.script`));
            await t.game(`(${B}.LD.wait = 300, true)`); await ask(`() => new Promise(r => { window.__late = () => r(window.__ld); })`); said = await shut(); await t.until(`window.__r === "none"`, 9000); t.check("slow: the same, and she isn't hired behind her own back", /minute/.test(said) && await t.game(`ctx.space.ways.rank === 0`), said);
            await t.game(`(window.__late(), true)`); await t.until(`!!window.__lulu3d.ctx.space.debug.Ways.debug.LD.m`, 9000); await t.game(`(${B}.LD.get = window.__get, ${B}.LD.wait = 3500, true)`); t.check("it goes on coming, and then she can work", await t.game(`!!${B}.SCENES.sweep`));
        },
    },
    {
        name: "space: every piece of work, good hands and clumsy ones",
        run: async t => {
            await t.game(`(${B}.reset(), ctx.careers.debug.S().roles.space && delete ctx.careers.debug.S().roles.space, delete (ctx.careers.debug.S().past || {}).space, ${B}.X.quick = false, ${B}.X.pick = null, true)`); const play = async (id, q) => { await t.game(`(${B}.X.bot = ${q}, window.__out = null, ${B}.run("${id}").then(r => { window.__out = r || "left"; }), true)`); for (let i = 0; i < 80; i++) { await t.game(`window.__fast(240)`); const r = await t.game(`window.__out`); if (r) return r; await t.frames(1); } return null; };
            for (const id of ["sweep", "pane", "cow", "hoses", "check", "count", "spin", "soup", "wall", "suit"]) { const a = await play(id, 0.95), b = await play(id, 0.1); t.check(`${id}: good hands do well ${a && a.grade}`, !!a && a.grade >= 0.6); t.check(`${id}: clumsy ones do worse, and it still ends ${b && b.grade}`, !!b && typeof b.grade === "number" && b.grade < a.grade); }
            await t.frames(3); const left = await t.game(`(() => { let n = 0; ctx.scene.traverse(o => { if (/^SpaceWay_/.test(o.name)) n++; }); return n + "/" + !!ctx.foot.debug.F.script + "/" + !!${B}.X.on; })()`); t.check("every scene packs up after itself", left === "0/false/false", left);
            t.check("her own clothes are back on", await t.game(`(() => { let ok = 0; ctx.foot.debug.F.lulu.obj.traverse(m => { if (m.isMesh && m.material && m.material.name === "Bottom" && m.visible) ok = 1; }); return !!ok; })()`));
            await t.game(`(${B}.X.bot = null, window.__out = null, ${B}.run("sweep").then(r => { window.__out = r || "left"; }), true)`); await t.until(`!!window.__lulu3d.ctx.space.debug.Ways.debug.X.on`, 20000); await t.game(`(ctx.foot.debug.F.script.update(1 / 30, { back: true }), true)`); await t.frames(2); t.check("she can always walk off", (await t.game(`window.__out`)) === "left");
        },
    },
    {
        name: "space: from the broom to the captain's seat",
        run: async t => {
            await t.game(`(${B}.reset(), ctx.careers.debug.S().roles.space && delete ctx.careers.debug.S().roles.space, delete (ctx.careers.debug.S().past || {}).space, ${B}.X.quick = false, ${B}.X.pick = null, true)`); const J = `${B}.Job`, rank = () => t.game(`ctx.space.ways.rank`), S = k => t.game(`${B}.S.${k}`);
            await t.game(`(ctx.space.ways.near = () => [], ${B}.X.quick = true, ${B}.X.bot = 0.95, ${B}.X.pick = 0, window.__go = [], true)`);
            await t.game(`(window.__coins = () => ctx.highlife.debug.purse(), window.__shift = async who => { let d = 0, r = null; const J = ${J}; (J.rank() ? J.shift(who) : J.apply(who)).then(v => { r = v; d = 1; }, e => { r = String(e); d = 1; }); for (let i = 0; i < 6000 && !d; i++) { window.__fast(90); await new Promise(q => setTimeout(q, 0)); } return { r, d }; }, true)`);
            const shift = async (who = "besen") => { await t.game(`(window.__s = null, window.__shift("${who}").then(r => { window.__s = r; }), true)`); await t.until(`!!window.__s`, 90000); return t.game(`window.__s`); };
            t.check("Mrs. Besen has work for her", (await t.game(`ctx.space.ways.offers("hangar", "besen").filter(o => o.who === "besen").map(o => o.id).join()`)) === "apply"); const c0 = await t.game(`window.__coins()`); const a = await shift(); const c1 = await t.game(`window.__coins()`), p1 = await t.game(`(ctx.careers.debug.K.log.filter(l => l.ev === "paid").pop() || {}).paid`);
            t.check(`hired: three pieces of work, paid ${p1}`, a.r === true && p1 >= 80 && p1 <= 104 && c1 - c0 >= p1 && (await S("floors")) === 3, JSON.stringify(await t.game(`ctx.careers.debug.K.log.slice(-8)`))); t.check("Faivish hears of her: ground crew", (await rank()) === 2);
            for (let i = 0; i < 4 && (await rank()) < 3; i++) await shift("faivish"); t.check("a trainee", (await rank()) === 3); for (let i = 0; i < 4 && (await rank()) < 4; i++) await shift("springer"); t.check(`crew: the chair, the soup, the wall and the suit ${JSON.stringify(await S("ex"))}`, (await rank()) === 4);
            await t.game(`(ctx.space.ride.go = async o => { window.__go.push(o); return { how: "home", secs: 400, saw: [], job: { id: "antenna", grade: 0.9 }, walk: 1, vayter: 1, souvenir: null, landed: null }; }, true)`); const c2 = await t.game(`window.__coins()`); await shift("tzenner"); const c3 = await t.game(`window.__coins()`); const go = await t.game(`window.__go[0]`); t.check(`crew: her work is the ride, paid ${c3 - c2}`, go && go.way === "job" && go.role === "crew" && !!go.job && c3 - c2 >= 100);
            for (let i = 0; i < 4 && (await rank()) < 5; i++) await shift("tzenner"); t.check("three nice flights: captain", (await rank()) === 5); await t.game(`(ctx.space.ride.go = async () => ({ how: "home", secs: 300, saw: [], job: null, walk: 0, landed: {} }), true)`); await t.L(`import("./js/features/careers/engine.js").then(m => { const l = m.ledger(); l.n = 0; l.by = {}; l.coins = 0; return true; })`); const cs = await t.game(`window.__coins()`), fl = await t.game(`JSON.stringify(ctx.space.debug.Ways.debug.S.flown)`); await shift("tzenner"); const ps = await t.game(`window.__coins()`) - cs, fl2 = await t.game(`JSON.stringify(ctx.space.debug.Ways.debug.S.flown)`); t.check(`up and down without the antenna: the short pay (${ps})`, ps >= 100 && ps <= 200, fl + fl2); await t.game(`(ctx.space.ride.go = async () => null, true)`); const c4 = await t.game(`window.__coins()`), n = await shift("tzenner"); t.check("it didn't leave: nothing paid, nothing hangs", n.d === 1 && (await t.game(`window.__coins()`)) === c4 && !(await t.game(`ctx.careers.onShift()`)));
            // the screw
            await t.game(`(${J}.quit("besen"), true)`); await t.frames(3); t.check("she can quit", (await rank()) === 0); await t.game(`(${B}.reset(), ${B}.S.floors = 1, true)`); const back = await shift();  t.check("she comes back, a step below where she was", (await rank()) === 4 && back.d === 1, JSON.stringify(back));
        },
    },
    {
        name: "space: a new sweeper finds the screw; let go, and why not today",
        run: async t => {
            await t.game(`(${B}.reset(), ctx.careers.debug.S().roles.space && delete ctx.careers.debug.S().roles.space, delete (ctx.careers.debug.S().past || {}).space, ${B}.X.quick = false, ${B}.X.pick = null, true)`); const J = `${B}.Job`; await t.game(`(${B}.X.quick = true, ${B}.X.bot = 0.95, ${B}.X.pick = 0, ${B}.S.floors = 1, window.__s = null, window.__steps = [], true)`);
            await t.game(`((async () => { let d = 0; ${J}.apply("besen").then(() => { d = 1; }, () => { d = 1; }); for (let i = 0; i < 6000 && !d; i++) { window.__fast(90); await new Promise(q => setTimeout(q, 0)); } window.__s = 1; })(), true)`); await t.until(`!!window.__s`, 90000);
            t.check("the screw turned up and Faivish has it", (await t.game(`${B}.S.screw`)) === "faivish"); t.check("which is worth a floor or two to her: ground crew", (await t.game(`ctx.space.ways.rank`)) === 2);
            await t.game(`(${B}.S.screw = "kept", true)`); t.check("kept: she can still give it back, or sell it by the fence", await t.game(`ctx.space.ways.offers("hangar", "faivish").some(o => o.id === "screw") && ctx.space.ways.offers("fence").some(o => o.id === "sell")`)); const c = await t.game(`ctx.highlife.debug.purse()`); await t.game(`(${J}.sellScrew(), true)`); await t.frames(3); t.check("sixty for it, once", (await t.game(`ctx.highlife.debug.purse()`)) === c + 60 && !(await t.game(`ctx.space.ways.offers("fence").some(o => o.id === "sell")`)));
            await t.game(`(ctx.space.clock.force.rest = true, true)`); await t.game(`(window.__s = null, ${J}.shift("besen").then(r => { window.__s = [r]; }), true)`); await t.until(`!!window.__s`, 20000); t.check("closed: nobody sweeps today", (await t.game(`window.__s[0]`)) === false);
        },
    },
];
module.exports = {
    name: "spacejobs", query: "&space=1&enable=space,careers,foot,clothes,react,law,phone,landmarks,highlife,power", viewport: { width: 844, height: 390 }, save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) { await site(t); for (const p of PARTS) try { await p.run(t); } catch (e) { t.check(`${p.name}: no exception`, false, String(e && e.stack || e).slice(0, 500)); } },
};
